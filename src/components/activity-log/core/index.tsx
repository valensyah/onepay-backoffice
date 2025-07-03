import { AButton } from '@/components/button/AButton';
import { ChakraJsonDisplay } from '@/components/json/json-formatter';
import { OnModalReady } from '@/components/modal/ModalInfo';
import { Pagination } from '@/components/pagination/Pagination';
import { TableSearchFilter } from '@/components/table-search-filter/TableSearchFilter';
import { XTable } from '@/components/table/XTable';
import { defaultErrorToastProps, openExcelBuffer } from '@/util';
import {
  Badge,
  Box,
  Button,
  Code,
  Flex,
  Text,
  useToast,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalCloseButton,
  useDisclosure,
  Switch,
} from '@chakra-ui/react';
import axios from 'axios';
import saveAs from 'file-saver';
import JSZip from 'jszip';
import moment from 'moment';
import { useEffect, useState } from 'react';
import { FiEye } from 'react-icons/fi';

export default function ActivityCore() {
  const [isLoadedDataInit, setIsLoadedDataInit] = useState(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [list_transaction, setListTransaction] = useState<any>({
    pagination: {
      total: 0,
      offset: 0,
      limit: 10
    },
    data: [],
  });
  const [page, setPage] = useState<number>(0);
  const [limit, setLimit] = useState<number>(10);
  const [q, setQ] = useState<string>('');
  const [querymerchantId, setQueryMerchantId] = useState<string>('');
  const [method, setMethod] = useState<string>('');
  const [queryStatusCode, setQueryStatusCode] = useState<any>();
  const [queryStats, setQueryStats] = useState<string>('');
  const [modalExport, setModalExport] = useState<OnModalReady | null>(null);
  const [progressExport, setProgressExport] = useState<number>(0);
  const [maskSensitive, setMaskSensitive] = useState<boolean>(false);

  const [methodList] = useState<any>([
    { label: "GET", value: "GET" },
    { label: "POST", value: "POST" },
    { label: "PUT", value: "PUT" },
    { label: "DELETE", value: "DELETE" },
    { label: "OPTIONS", value: "OPTIONS" },
  ]);

  const [statusCode] = useState<any>([
    { label: 200, value: 200 },
    { label: 201, value: 201 },
    { label: 202, value: 202 },
    { label: 400, value: 400 },
    { label: 401, value: 401 },
    { label: 403, value: 403 },
    { label: 404, value: 404 },
    { label: 408, value: 408 },
    { label: 409, value: 409 },
    { label: 429, value: 429 },
    { label: 500, value: 500 },
    { label: 502, value: 502 },
    { label: 503, value: 503 },
    { label: 504, value: 504 },
  ]);

  const [statsList] = useState<any>([
    { label: "Success", value: "success" },
    { label: "Error", value: "error" },
  ]);

  const handleQueryChange = (newQuery: string) => {
    setQ(newQuery.trim());
  };

  const [optionsMerchant, setOptionsMerchant] = useState<
    { label: string; value: string }[]
  >([]);

  const [range_date, setRangeDate] = useState<Date[]>([
    moment().startOf('day').toDate(),
    moment().endOf('day').toDate(),
  ]);

  // Modal state for viewing full response body
  const { isOpen, onOpen, onClose } = useDisclosure();
  const [selectedLogResponse, setSelectedLogResponse] = useState<{
    id: number;
    request_url: string;
    response_body: string;
    size_readable: string;
  } | null>(null);
  const [loadingResponse, setLoadingResponse] = useState(false);

  const total_page = Math.ceil((list_transaction.pagination?.total || 0) / limit);
  const toast = useToast();

  // Function to load full response body
  const loadFullResponse = async (logId: number) => {
    setLoadingResponse(true);
    try {
      const response = await axios.get(`/core-log/${logId}/response`);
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

  async function getListActivityLog() {
    setLoading(true);

    const params = {
      limit,
      offset: page * limit,
      q,
      merchant_id: querymerchantId,
      method,
      status_code: queryStatusCode,
      status: queryStats,
      start_date: moment(range_date[0]).format('YYYY-MM-DD'),
      end_date: moment(range_date[1]).format('YYYY-MM-DD'),
      mask_sensitive: maskSensitive,
    };

    try {
      const response = await axios.get('/core-log', { params });
      console.log(response.data);
      setListTransaction(response.data);
      if (response.data.data.length === 0) {
        toast({
          description: 'Data tidak ditemukan atau tidak ada transaksi',
          ...defaultErrorToastProps,
        });
      }
    } catch (err: any) {
      toast({
        description: err.response?.data?.toString() || 'Error fetching data',
        ...defaultErrorToastProps,
      });
    } finally {
      setLoading(false);
      setIsLoadedDataInit(true);
    }
  }

  async function getListMerchant() {
    try {
      const response = await axios.get('/merchant', {
        params: {
          limit: 1000,
          offset: 0,
          only_production: true,
          q: '',
          menu: 'ACTIVITIES LOG',
        },
      });

      const merchants: any = response.data;
      setOptionsMerchant(
        Array.from(
          new Set(
            merchants.data.map((merchant: any) => ({
              label: merchant.name,
              value: merchant.id,
            })),
          ),
        ),
      );
    } catch (err: any) {
      toast({
        description: err.toString(),
        ...defaultErrorToastProps,
      });
    }
  }

  async function exportList() {
      setLoading(true);
  
      if (!range_date[0] || !range_date[1]) {
        return;
      }
  
      if (moment(range_date[1]).diff(range_date[0], "days") >= 90) {
        toast({
          description: "Date cannot be over than 3 months",
          ...defaultErrorToastProps,
        });
        return;
      }
  
      try {
        if (list_transaction.total === 0) {
          toast({
            description: "No transactions found for export.",
            ...defaultErrorToastProps,
          });
        }
        modalExport?.open();
        const limitData: number | any = process.env.LIMIT_EXPORT_DATA ?? 1000;
        const totalFile = Math.ceil(list_transaction.pagination.total / limitData);
  
        const take = parseInt(limitData);
        let skip = 0;
  
        const bufferList = [];
  
        for (let i = 1; i <= totalFile; i++) {
          const data = await axios.get("/core-log-export", {
            params: {
              limit: take,
              offset: skip,
              q,
              merchant_id: querymerchantId,
              method,
              status_code: queryStatusCode,
              status: queryStats,
              start_date: moment(range_date[0]).format('YYYY-MM-DD'),
              end_date: moment(range_date[1]).format('YYYY-MM-DD'),
              mask_sensitive: maskSensitive,
            },
          });
  
          bufferList.push(data.data.buffer);
          skip += take;
          setProgressExport((i / totalFile) * 100);
        }
  
        const zip = new JSZip();
  
        let i = 1;
        bufferList.forEach((file: any) => {
          zip.file(`Core Log List Part ${i}.xlsx`, file.data);
          i = i + 1;
        });
  
        const content = await zip.generateAsync({ type: "blob" });
        setTimeout(() => {
          saveAs(
            content,
            `CoreLog List ${moment().format("DD-MM-YYYY HH-mm-ss")}.zip`
          );
        }, 1000);
      } catch (err: any) {
        let errorDescription = "";
        if (err.response.data instanceof ArrayBuffer) {
          const decodedString = new TextDecoder().decode(
            new Uint8Array(err.response.data)
          );
          errorDescription = decodedString;
        } else {
          errorDescription = err.response.data.toString();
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

  useEffect(() => {
    getListMerchant();
    getListActivityLog();
  }, []);

  useEffect(() => {
    if (isLoadedDataInit) {
      getListActivityLog();
    }
  }, [page, limit]);

  useEffect(() => {
    console.log(queryStats)
    if (isLoadedDataInit) {
      setPage(0);
      getListActivityLog();
    }
  }, [q, queryStatusCode, queryStats, method, querymerchantId]);

  useEffect(() => {
    if (isLoadedDataInit) {
      getListActivityLog();
    }
  }, [range_date]);

  useEffect(() => {
    if (isLoadedDataInit) {
      getListActivityLog();
    }
  }, [maskSensitive]);

  return (
    <Flex direction="column" gap="20px">
      <Flex p={'12px'} align={'center'} gap={'10px'} flexWrap={'wrap'}>
        <TableSearchFilter
          query={q}
          onQueryChange={handleQueryChange}
          onDatesChange={setRangeDate}
          placeholder="Search by transaction ID, URL, etc"
          dates={range_date}
          disabledDateFilter={true}
          clearValue={q === ''}
        />
        <TableSearchFilter
          query={querymerchantId}
          onQueryChange={setQueryMerchantId}
          onDatesChange={setRangeDate}
          dates={range_date}
          enabledDropdownFilter={true}
          placeholder={"All Merchant"}
          options={optionsMerchant}
          disabledDateFilter={true}
          clearValue={querymerchantId === ''}
        />
        <TableSearchFilter
          query={method}
          onQueryChange={setMethod}
          onDatesChange={setRangeDate}
          dates={range_date}
          enabledDropdownFilter={true}
          placeholder={"Method"}
          options={methodList}
          disabledDateFilter={true}
          clearValue={method === ''}
        />
        <TableSearchFilter
          query={queryStatusCode}
          onQueryChange={setQueryStatusCode}
          onDatesChange={setRangeDate}
          dates={range_date}
          enabledDropdownFilter={true}
          placeholder={"Status Code"}
          options={statusCode}
          disabledDateFilter={true}
          clearValue={queryStatusCode === undefined}
        />
        <TableSearchFilter
          query={queryStats}
          onQueryChange={setQueryStats}
          onDatesChange={setRangeDate}
          dates={range_date}
          enabledDropdownFilter={true}
          placeholder={"Status"}
          options={statsList}
          clearValue={queryStats === ''}
        />
        <AButton
          isLoading={loading}
          onClick={exportList}
          bgColor={"white"}
          color={"#2394E5"}
          borderWidth={"1px"}
          borderColor={"#2394E5"}
        >
          Export
        </AButton>
        
        {/* Data Masking Toggle */}
        {/* <Flex 
          align="center" 
          gap="12px" 
          bg="white" 
          p="8px 12px" 
          borderRadius="8px" 
          border="1px solid #E2E8F0"
          _hover={{ borderColor: "#CBD5E0" }}
          transition="all 0.2s"
        >
          <Text 
            fontSize="sm" 
            fontWeight="medium"
            color={maskSensitive ? "green.600" : "gray.600"}
            minW="fit-content"
          >
            {maskSensitive ? "🔒 Masked Data" : "👁️ Raw Data"}
          </Text>
          <Switch
            size="md"
            colorScheme="green"
            isChecked={maskSensitive}
            onChange={(e: any) => setMaskSensitive(e.target.checked)}
          />
        </Flex> */}
      </Flex>

      <Flex
        borderRadius={'12px'}
        bg={'#FFF'}
        direction={'column'}
        gap={'12px'}
      >
        <XTable
          loading={loading}
          data={{
            header: [
              {
                label: 'Ref ID',
                key: 'id',
                renderValue(trx: any) {
                  return trx.id;
                },
              },
              {
                label: 'Merchant',
                key: 'merchant.name',
                renderValue(trx: any) {
                  return trx.merchant?.name || '-';
                },
              },
              {
                label: 'Status',
                key: 'status',
                renderValue(trx: any) {
                  return trx.status.toLowerCase() !== "error" && trx.status.toLowerCase() !== "failed" ? (
                    <Badge colorScheme="green">{trx.status}</Badge>
                  ) : (
                    <Badge colorScheme="red">{trx.status}</Badge>
                  )
                },
              },
              {
                label: 'IP',
                key: 'ip',
                renderValue(trx: any) {
                  return trx.ip || '-';
                },
              },
              {
                label: 'User Agent',
                key: 'user_agent',
                renderValue(trx: any) {
                  return trx.user_agent || '-';
                },
              },
              {
                label: 'Status Code',
                key: 'status_code',
                renderValue(trx: any) {
                  return trx.status_code;
                },
              },
              {
                label: 'Request Method',
                key: 'method',
                renderValue(trx: any) {
                  return trx.method;
                },
              },
              {
                label: "Request Header",
                key: "request_header",
                renderValue(trx: any) {
                  if (!trx?.request_header) return "-";

                  try {
                    const data = JSON.parse(trx.request_header || "{}");
                    return (
                      <ChakraJsonDisplay data={data} />
                    );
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
                          {trx.request_header}
                        </Code>
                      </Box>
                    );
                  }
                },
              },
              {
                label: "Request Body",
                key: "request_body",
                renderValue(trx: any) {
                  if (!trx?.request_body) return "-";

                  try {
                    const data = JSON.parse(trx.request_body || "{}");
                    return (
                      <ChakraJsonDisplay data={data} />
                    );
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
                          {trx.request_body}
                        </Code>
                      </Box>
                    );
                  }
                },
              },
              {
                label: "Response Data",
                key: "response_data",
                renderValue(trx: any) {
                  const responsePreview = trx.response_body_preview || trx.response_data;
                  const hasLargeResponse = trx.has_large_response;
                  
                  if (!responsePreview) return "-";

                  const isLarge = hasLargeResponse || (responsePreview && responsePreview.length > 500);
                  const isTruncated = responsePreview?.includes('[TRUNCATED]');

                  return (
                    <Box>
                      {responsePreview && (
                        <Box maxW="700px">
                          {(() => {
                            try {
                              // Try to parse as JSON and use ChakraJsonDisplay with built-in View Full
                              const cleanedPreview = responsePreview.replace('...[TRUNCATED]', '');
                              const parsed = JSON.parse(cleanedPreview);
                              return (
                                <ChakraJsonDisplay 
                                  data={parsed} 
                                  isLimit 
                                  maxChars={400}
                                  maxHeight="400px"
                                  enableViewFull={isLarge || hasLargeResponse || isTruncated}
                                  onViewFull={loadFullResponse}
                                  logId={trx.id}
                                  truncated={isTruncated}
                                />
                              );
                            } catch (error) {
                              // If not valid JSON, show as formatted text in Code block
                              return (
                               <Box>
                                  {(isLarge || hasLargeResponse || isTruncated) && (
                                    <Button
                                      size="xs"
                                      colorScheme="blue"
                                      variant="outline"
                                      leftIcon={<FiEye />}
                                      onClick={() => loadFullResponse(trx.id!)}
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
                key: 'status_code',
                renderValue(trx: any) {
                  return trx.status_code === 200 ? (
                    <Text>Success</Text>
                  ) : trx.status_code === 400 || trx.status_code === 401 || trx.status_code === 403 || trx.status_code === 500 || trx.status_code === 502 ? (
                    <Text>Error</Text>
                  ) : (
                    <Text>-</Text>
                  );
                },
              },
              {
                label: 'URL',
                key: 'url',
                renderValue(trx: any) {
                  return trx.url;
                },
              },
              {
                label: 'Path',
                key: 'path',
                renderValue(trx: any) {
                  return trx.path || '-';
                },
              },
              {
                label: 'Date Created',
                key: 'created_at',
                renderValue(trx: any) {
                  return moment(trx.created_at).format(
                    'DD/MM/YYYY HH:mm',
                  );
                },
              },
            ],
            data: list_transaction.data || [],
          }}
        />
        <Flex p={'12px 18px'}>
          <Pagination
            page={page}
            numberOfPages={total_page}
            limit={limit}
            onLimitChange={setLimit}
            onPageChange={setPage}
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
                      return (
                        <ChakraJsonDisplay 
                          data={parsed}
                          isLimit={false}
                        />
                      );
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
                        description: "Response body copied to clipboard",
                        status: "success",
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
    </Flex>
  );
}