import {
  Box,
  Code,
  Flex,
  Text,
  useToast,
  Button,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalCloseButton,
  useDisclosure,
} from '@chakra-ui/react';
import { TableSearchFilter } from '@/components/table-search-filter/TableSearchFilter';
import { generateGetServerSideProps } from '../../../../cookies.util';
import { useCallback, useEffect, useState } from 'react';
import { defaultErrorToastProps, openExcelBuffer } from '@/util';
import { FiDownload, FiEye } from 'react-icons/fi';
import moment from 'moment';
import axios from 'axios';
import { XTable } from '@/components/table/XTable';
import { AButton } from '@/components/button/AButton';
import { Pagination } from '@/components/pagination/Pagination';
import TimeSearchFilter from '@/components/table-search-filter/TimeSearchFilter';
import type { OnModalReady } from '@/components/modal/ModalInfo';
import JSZip from 'jszip';
import { saveAs } from 'file-saver';
import type { AdminLog } from 'data-design/src/entity/AdminLog.entity';
import TimeRangeSearchFilter from '@/components/table-search-filter/TimeSearchRangeFilter';
import { ChakraJsonDisplay } from '@/components/json/json-formatter';

export const getServerSideProps = generateGetServerSideProps('admin-log');

interface TimeRange {
  start: {
    hour: string;
    minute: string;
  };
  end: {
    hour: string;
    minute: string;
  };
}

interface AdminLogResponse {
  total: number;
  data: AdminLog[];
}
interface Options {
  label: string;
  value: string;
}
interface Time {
  hour: string;
  minute: string;
}
enum ActivitesTabType {
  ACTIVITIES_USER = 'ACTIVITIES_USER',
  ACTIVITIES_CORE = 'ACTIVITIES_CORE',
}

const optionsMethod: Options[] = [
  {
    label: 'GET',
    value: 'GET',
  },
  {
    label: 'POST',
    value: 'POST',
  },
  {
    label: 'PUT',
    value: 'PUT',
  },
  {
    label: 'DELETE',
    value: 'DELETE',
  },
];

export default function ActivityUser() {
  const [isLoadedDataInit, setIsLoadedDataInit] = useState(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [userLog, setUserLog] = useState<AdminLogResponse>({
    total: 0,
    data: [],
  });
  const [page, setPage] = useState<number>(0);
  const [limit, setLimit] = useState<number>(10);
  const [modalExport, setModalExport] = useState<OnModalReady | null>(null);
  const [progressExport, setProgressExport] = useState<number>(0);
  const total_page = Math.ceil(userLog.total / limit);
  const toast = useToast();

  const [q, setQ] = useState<string>('');
  const [queryRole, setQueryRole] = useState<string>('');
  const [queryMethod, setQueryMethod] = useState<string>('');
  const [range_date, setRangeDate] = useState<Date[]>([
    moment().startOf('day').toDate(),
    moment().endOf('day').toDate(),
  ]);
  const [timeRange, setTimeRange] = useState<TimeRange>({
    start: { hour: '00', minute: '00' },
    end: { hour: '23', minute: '59' },
  });
  const [timeFilterEnabled, setTimeFilterEnabled] = useState<boolean>(false);
  const [optionsRole, setOptionsRole] = useState<Options[]>([]);

  // Modal state for viewing full response body
  const { isOpen, onOpen, onClose } = useDisclosure();
  const [selectedLogResponse, setSelectedLogResponse] = useState<{
    id: number;
    request_url: string;
    response_body: string;
    size_readable: string;
  } | null>(null);
  const [loadingResponse, setLoadingResponse] = useState(false);

  const handleQueryChange = (newQuery: string) => {
    setQ(newQuery.trim());
  };

  // Function to load full response body
  const loadFullResponse = async (logId: number) => {
    setLoadingResponse(true);
    try {
      const response = await axios.get(`/admin-log/${logId}/response`);
      setSelectedLogResponse(response.data);
      onOpen();
    } catch (err: any) {
      toast({
        description: err.response?.data?.message || 'Failed to load response details',
        ...defaultErrorToastProps,
      });
    } finally {
      setLoadingResponse(false);
    }
  };

  const getRoleList = useCallback(async () => {
    try {
      const response = await axios.get('/role/filter');
      const data = response.data.data;
      const optionsRole = data.map((role: any) => ({
        label: role.name,
        value: role.name,
      }));
      setOptionsRole(optionsRole);
      return optionsRole;
    } catch (err: any) {
      const errorDescription =
        err.response?.data?.toString() || err.message || 'An unexpected error occurred.';
      toast({
        description: errorDescription,
        ...defaultErrorToastProps,
      });
    }
  }, [toast]);

  const getListUserActivity = useCallback(async () => {
    setLoading(true);
    const params: any = {
      limit,
      search: q,
      offset: page * limit,
      start_date: moment(range_date[0]).format('YYYY-MM-DD'),
      end_date: moment(range_date[1]).format('YYYY-MM-DD'),
      role_name: queryRole,
      request_method: queryMethod,
    };

    if (timeFilterEnabled) {
      params.start_time = `${timeRange.start.hour}:${timeRange.start.minute}`;
      params.end_time = `${timeRange.end.hour}:${timeRange.end.minute}`;
    }

    if (!range_date[0] || !range_date[1]) {
      return;
    }
    if (moment(range_date[1]).diff(range_date[0], 'days') >= 90) {
      toast({
        description: 'Date cannot be over than 3 months',
        ...defaultErrorToastProps,
      });
      return;
    }

    try {
      const response = await axios.get('/admin-log', {
        params,
      });

      setUserLog(response.data);

      // Debug: Check what data we're receiving
      console.log('🔍 Response data sample:', {
        total: response.data.total,
        dataLength: response.data.data.length,
        firstItem: response.data.data[0],
        hasResponsePreview: !!response.data.data[0]?.response_body_preview,
        hasLargeResponse: response.data.data[0]?.has_large_response,
        responseBodyLength: response.data.data[0]?.response_body?.length,
        responsePreviewLength: response.data.data[0]?.response_body_preview?.length,
      });

      if (response.data.total === 0) {
        toast({
          description: 'Data tidak ditemukan atau tidak ada transaksi',
          ...defaultErrorToastProps,
        });
      }
    } catch (err: any) {
      toast({
        description: err.response.data.toString(),
        ...defaultErrorToastProps,
      });
    } finally {
      setLoading(false);
    }
  }, [limit, page, q, range_date, queryRole, queryMethod, timeRange, timeFilterEnabled, toast]);

  async function exportList() {
    setLoading(true);

    if (!range_date[0] || !range_date[1]) {
      return;
    }

    if (moment(range_date[1]).diff(range_date[0], 'days') >= 90) {
      toast({
        description: 'Date cannot be over than 3 months',
        ...defaultErrorToastProps,
      });
      return;
    }

    try {
      const totalData = userLog.total ?? 0;

      console.log('totalData', totalData);

      if (totalData === 0) {
        console.log(process.env.LIMIT_EXPORT_DATA ?? 25000);
        toast({
          description: 'No transactions found for export.',
          ...defaultErrorToastProps,
        });
        return;
      }

      modalExport?.open();
      const limitData: number | any = process.env.LIMIT_EXPORT_DATA ?? 25000;
      const totalFile = Math.ceil(totalData / limitData);

      console.log('totalFile', totalFile);

      const take = Number.parseInt(limitData);
      let skip = 0;

      const bufferList = [];

      for (let i = 1; i <= totalFile; i++) {
        const response = await axios.get('/admin-log-export', {
          params: {
            limit: take,
            search: q,
            offset: skip,
            start_date: moment(range_date[0]).format('YYYY-MM-DD'),
            end_date: moment(range_date[1]).format('YYYY-MM-DD'),
            role_name: queryRole,
            request_method: queryMethod,
          },
          // responseType: "arraybuffer",
        });

        bufferList.push(response.data.buffer);
        skip = skip + take;
        setProgressExport((i / totalFile) * 100);
      }

      const zip = new JSZip();

      let i = 1;
      interface BufferFile {
        data: Uint8Array | ArrayBuffer;
      }

      for (const file of bufferList as BufferFile[]) {
        zip.file(`Activites Log Part ${i}.xlsx`, file.data);
        i = i + 1;
      }

      const content = await zip.generateAsync({ type: 'blob' });
      setTimeout(() => {
        saveAs(content, `Activites Log List ${moment().format('DD-MM-YYYY HH-mm-ss')}.zip`);
      }, 1000);
    } catch (err: any) {
      let errorDescription = '';
      if (err.response?.data instanceof ArrayBuffer) {
        const decodedString = new TextDecoder().decode(new Uint8Array(err.response.data));
        errorDescription = decodedString;
      } else {
        errorDescription = err.response.data.toString();
        // errorDescription = err.message;
        // errorDescription = "Ada error"
      }
      toast({
        description: errorDescription,
        ...defaultErrorToastProps,
      });
    } finally {
      setTimeout(() => {
        setLoading(false);
        setProgressExport(0);
        modalExport?.close();
      }, 1000);
    }
  }

  const handleApplyTimeRange = (startTime: Time, endTime: Time) => {
    const startMinutes = parseInt(startTime.hour) * 60 + parseInt(startTime.minute);
    const endMinutes = parseInt(endTime.hour) * 60 + parseInt(endTime.minute);

    if (startMinutes > endMinutes) {
      toast({
        description: 'Start time cannot be greater than end time',
        ...defaultErrorToastProps,
      });
      return;
    }

    setTimeRange({ start: startTime, end: endTime });
    setTimeFilterEnabled(true);
  };

  const resetTimeFilter = () => {
    setTimeRange({
      start: { hour: '00', minute: '00' },
      end: { hour: '23', minute: '59' },
    });
    setTimeFilterEnabled(false);
  };

  useEffect(() => {
    if (!isLoadedDataInit) {
      setIsLoadedDataInit(true);
    } else {
      getListUserActivity();
      getRoleList();
    }
  }, [getRoleList, isLoadedDataInit, getListUserActivity]);

  return (
    <>
      <Flex p={'12px'} align={'center'} gap={'10px'} flexWrap={'wrap'}>
        <TableSearchFilter
          query={q}
          onQueryChange={handleQueryChange}
          onDatesChange={setRangeDate}
          placeholder="Search "
          dates={range_date}
          disabledDateFilter={true}
          enableTooltip={true}
          tooltipText="Search by name, description, ip, device, browser"
        />
        <TableSearchFilter
          query={queryRole}
          onQueryChange={setQueryRole}
          onDatesChange={setRangeDate}
          dates={range_date}
          enabledDropdownFilter={true}
          placeholder={'Role'}
          options={optionsRole}
          disabledDateFilter={true}
          clearValue={queryRole === ''}
        />
        <TableSearchFilter
          query={queryMethod}
          onQueryChange={setQueryMethod}
          onDatesChange={setRangeDate}
          dates={range_date}
          enabledDropdownFilter={true}
          placeholder={'Method'}
          options={optionsMethod}
          clearValue={queryMethod === ''}
        />
        <TimeRangeSearchFilter
          startTime={timeRange.start}
          endTime={timeRange.end}
          onApplyTimeRange={handleApplyTimeRange}
          onReset={resetTimeFilter}
          enabled={timeFilterEnabled}
        />
        <AButton
          isLoading={loading}
          onClick={exportList}
          bgColor={'white'}
          color={'#2394E5'}
          borderWidth={'1px'}
          borderColor={'#2394E5'}
          leftIcon={<FiDownload />}
        >
          Export
        </AButton>
      </Flex>
      <Flex borderRadius={'12px'} bg={'#FFF'} direction={'column'} gap={'12px'}>
        <XTable
          loading={loading}
          data={{
            header: [
              {
                label: 'Ref ID',
                key: 'ref',
                renderValue: (user: AdminLog) => user.id,
              },
              {
                label: 'Name',
                key: 'name',
                renderValue: (user: AdminLog) => user.admin?.name ?? 'IT Support',
              },
              {
                label: 'Role',
                key: 'role',
                renderValue: (user: AdminLog) => user.admin?.role.name ?? '-',
              },
              {
                label: 'IP',
                key: 'ip',
                renderValue: (user: AdminLog) => user.ip,
              },
              {
                label: 'Device',
                key: 'device',
                renderValue: (user: AdminLog) => user.device,
              },
              {
                label: 'Browser',
                key: 'browser',
                renderValue: (user: AdminLog) => user.browser,
              },
              {
                label: 'Page Name',
                key: 'page_name',
                renderValue: (user: AdminLog) => {
                  return user.page_name && user.page_name !== '-' ? <AButton
                    bgColor={'#EDF6FF'}
                    border={'1px'}
                    borderColor={'#2394E5'}
                    color={'#2394E5'}
                    borderRadius={'4px'}
                    fontSize={'14px'}
                    fontWeight={'semibold'}
                    py={0}
                    px={'12px'}
                    letterSpacing={'0.4px'}
                  >{user.page_name}</AButton> : '-'
                },
              },
              {
                label: 'Request Method',
                key: 'method',
                renderValue: (user: AdminLog) => user.request_method,
              },
              {
                label: 'DTO',
                key: 'DTO',
                renderValue: (user: AdminLog) => {
                  if (!user?.log) return '-';

                  try {
                    const data = JSON.parse(user.log || '{}');
                    return <ChakraJsonDisplay data={data} isLimit maxChars={50} />;
                  } catch (error) {
                    return (
                      <Box color="red.500" p={2} fontSize="sm">
                        <Text fontWeight="bold">Error parsing JSON</Text>
                        <Code
                          colorScheme="gray"
                          p={2}
                          mt={1}
                          borderRadius="md"
                          whiteSpace="pre-wrap"
                          display="block"
                          maxH="50px"
                          maxW="100px"
                          overflowY="auto"
                          width="100%"
                          fontSize="xs"
                        >
                          {user.request_body}
                        </Code>
                      </Box>
                    );
                  }
                },
              },
              {
                label: 'Response Data',
                key: 'response_data',
                renderValue: (user: AdminLog) => {
                  const responsePreview = (user as any).response_body_preview || user.response_body;
                  const hasLargeResponse = (user as any).has_large_response;

                  console.log('🔍 Rendering response for user:', {
                    id: user.id,
                    hasResponsePreview: !!responsePreview,
                    hasLargeResponse,
                    responseLength: responsePreview?.length,
                    originalResponseLength: user.response_body?.length,
                  });

                  if (!responsePreview) return '-';

                  const isLarge =
                    hasLargeResponse || (responsePreview && responsePreview.length > 500);
                  const isTruncated = responsePreview?.includes('[TRUNCATED]');

                  return (
                    <Box>
                      {responsePreview && (
                        <Box maxW="700px">
                          {(() => {
                            try {
                              // Try to parse and format JSON with enhanced ChakraJsonDisplay
                              let cleanedPreview = responsePreview.replace('...[TRUNCATED]', '');

                              // First attempt: try parsing as-is
                              let parsed;
                              try {
                                parsed = JSON.parse(cleanedPreview);
                              } catch (firstError) {
                                // Second attempt: try unescaping the JSON string first
                                try {
                                  // Remove outer quotes if present and unescape
                                  if (
                                    cleanedPreview.startsWith('"') &&
                                    cleanedPreview.endsWith('"')
                                  ) {
                                    cleanedPreview = cleanedPreview.slice(1, -1);
                                  }
                                  // Unescape the JSON
                                  const unescaped = cleanedPreview
                                    .replace(/\\"/g, '"')
                                    .replace(/\\\\/g, '\\');
                                  parsed = JSON.parse(unescaped);
                                } catch (secondError) {
                                  // If both attempts fail, throw the original error
                                  throw firstError;
                                }
                              }

                              return (
                                <ChakraJsonDisplay
                                  data={parsed}
                                  isLimit
                                  maxChars={400}
                                  maxHeight="700px"
                                  enableViewFull={isLarge || hasLargeResponse || isTruncated}
                                  onViewFull={loadFullResponse}
                                  logId={user.id}
                                  truncated={isTruncated}
                                />
                              );
                            } catch (error) {
                              // If not valid JSON, show as formatted code with View Full button
                              return (
                                <Box>
                                  {(isLarge || hasLargeResponse || isTruncated) && (
                                    <Button
                                      size="xs"
                                      colorScheme="blue"
                                      variant="outline"
                                      leftIcon={<FiEye />}
                                      onClick={() => loadFullResponse(user.id!)}
                                      isLoading={loadingResponse}
                                      title="View full response"
                                      mb={2}
                                    >
                                      View Full
                                    </Button>
                                  )}
                                  <Code
                                    colorScheme="gray"
                                    p={2}
                                    borderRadius="md"
                                    whiteSpace="pre-wrap"
                                    display="block"
                                    maxH="200px"
                                    overflowY="auto"
                                    fontSize="xs"
                                  >
                                    {responsePreview.substring(0, 400) +
                                      (responsePreview.length > 400 ? '...' : '')}
                                  </Code>
                                </Box>
                              );
                            }
                          })()}
                        </Box>
                      )}
                    </Box>
                  );
                },
              },
              {
                label: 'Description',
                key: 'description',
                renderValue: (user: AdminLog) => user.action_category,
              },
              {
                label: 'Date Created',
                key: 'date_created',
                renderValue: (user: AdminLog) =>
                  moment(user.created_at).format('DD-MM-YYYY HH:mm:ss'),
              },
            ],
            data: userLog.data,
          }}
        />
        <Flex p={'12px 18px'}>
          <Pagination
            page={page}
            numberOfPages={total_page}
            limit={limit}
            onLimitChange={(newLimit) => {
              setLimit(newLimit);
              setPage(0);
              getListUserActivity();
            }}
            onPageChange={(newPage) => {
              setPage(newPage);
              getListUserActivity();
            }}
          />
        </Flex>
      </Flex>

      {/* Modal for viewing full response body */}
      <Modal isOpen={isOpen} onClose={onClose} size="full">
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>
            <Flex align="center" gap={3}>
              <Text>Full Response Body</Text>
              {selectedLogResponse && (
                <Box>
                  <Text fontSize="sm" color="gray.600">
                    Log ID: {selectedLogResponse.id} | Size: {selectedLogResponse.size_readable}
                  </Text>
                  <Text fontSize="xs" color="gray.500" isTruncated maxW="400px">
                    URL: {selectedLogResponse.request_url}
                  </Text>
                </Box>
              )}
            </Flex>
          </ModalHeader>
          <ModalCloseButton />
          <ModalBody pb={6}>
            {selectedLogResponse && (
              <Box>
                <Box
                  border="1px solid"
                  borderColor="gray.200"
                  borderRadius="md"
                  p={4}
                  maxH="80vh"
                  overflowY="auto"
                  bg="gray.50"
                >
                  {(() => {
                    try {
                      // Try to parse as JSON and use ChakraJsonDisplay
                      const parsed = JSON.parse(selectedLogResponse.response_body);
                      return <ChakraJsonDisplay data={parsed} isLimit={false} />;
                    } catch (error) {
                      // Show raw content in code block if not JSON
                      return (
                        <Code
                          w="100%"
                          whiteSpace="pre-wrap"
                          display="block"
                          fontSize="sm"
                          bg="transparent"
                        >
                          {selectedLogResponse.response_body}
                        </Code>
                      );
                    }
                  })()}
                </Box>

                <Flex mt={4} justify="space-between" align="center">
                  <Text fontSize="sm" color="gray.600">
                    Total characters: {selectedLogResponse.response_body.length.toLocaleString()}
                  </Text>
                  <Button
                    onClick={() => {
                      navigator.clipboard.writeText(selectedLogResponse.response_body);
                      toast({
                        description: 'Response body copied to clipboard',
                        status: 'success',
                        duration: 2000,
                      });
                    }}
                    size="sm"
                    colorScheme="blue"
                  >
                    Copy to Clipboard
                  </Button>
                </Flex>
              </Box>
            )}
          </ModalBody>
        </ModalContent>
      </Modal>
    </>
  );
}
