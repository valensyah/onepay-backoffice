import { AButton } from '@/components/button/AButton';
import { OptionData } from '@/components/form/interface';
import { formatRupiah } from '@/components/input-number';
import { PageStep } from '@/components/page-step/PageStep';
import { Pagination } from '@/components/pagination/Pagination';
import { ShadowContainer } from '@/components/shadow-container/ShadowContainer';
import { TableSearchFilter } from '@/components/table-search-filter/TableSearchFilter';
import { XTable } from '@/components/table/XTable';
import { TemplateAuth } from '@/template-auth';
import { defaultErrorToastProps, defaultSuccessToastProps, IPagination } from '@/util';
import { RecordsIcon } from '@/components/icons/RecordsIcon';
import { SettlementInProgress } from '@/components/settlement/SettlementInProgress';
import { Badge, Flex, Text, useToast, Tag, Spinner, keyframes } from '@chakra-ui/react';
import axios from 'axios';
import { Settlement } from 'data-design/src/entity/Settlement.entity';
import { MasterPG, PGStatus } from 'data-design/src/entity/MasterPG.entity';
import moment from 'moment';
import { useRouter } from 'next/router';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { generateGetServerSideProps, WithAdminPageProps } from '../../../../cookies.util';
import { FiXCircle } from 'react-icons/fi';
import {
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalFooter,
  ModalBody,
} from '@chakra-ui/react';

export const getServerSideProps = generateGetServerSideProps('settlement');

export default function (props: WithAdminPageProps) {
  const [isLoadedDataInit, setIsLoadedDataInit] = useState(false);
  const router = useRouter();
  const [loading, setLoading] = useState<boolean>(false);
  const [cancelLoading, setCancelLoading] = useState<boolean>(false);
  const [cancelStatus, setCancelStatus] = useState<
    'idle' | 'cancelling' | 'waiting' | 'success' | 'error'
  >('idle');
  const [queryPg, setQueryPg] = useState<string>('');
  const [optionsDataPaymentGateway, setOptionsDataPaymentGateway] = useState<OptionData[]>([]);
  const [queryStatus, setQueryStatus] = useState<string>('');
  const [queryMethod, setQueryMethod] = useState<string>('');
  const [list_transaction, setListTransaction] = useState<IPagination<Settlement>>({
    total: 0,
    data: [],
  });
  const [optionsStatus] = useState<OptionData[]>([
    {
      label: 'INITIAL',
      value: 'INITIAL',
    },
    {
      label: 'PROCESSING',
      value: 'PROCESSING',
    },
    {
      label: 'PARTIALLY PROCESSED',
      value: 'PARTIALLY_PROCESSED',
    },
    {
      label: 'FAILED',
      value: 'FAILED',
    },
    {
      label: 'CANCELLED',
      value: 'CANCELLED',
    },
    {
      label: 'DONE',
      value: 'DONE',
    },
  ]);
  const [optionsMethod] = useState<{ label: string; value: string }[]>([
    {
      label: 'API',
      value: 'API',
    },
    {
      label: 'UPLOAD',
      value: 'UPLOAD',
    },
  ]);
  const [page, setPage] = useState<number>(0);
  const [limit, setLimit] = useState<number>(10);
  const [range_date, setRangeDate] = useState<Date[]>([
    moment().startOf('month').toDate(),
    moment().endOf('month').toDate(),
  ]);
  const total_page = Math.ceil((list_transaction.total || 0) / limit);
  const toast = useToast();
  const pathname = usePathname();
  const [modalCancel, setModalCancel] = useState(false);
  const [cancel_data, setCancelData] = useState({});

  const getListPg = async () => {
    try {
      const response = await axios.get('/master-pg/filter', {
        params: {
          limit: 9999,
          offset: 0,
        },
      });
      const list: any = response.data;
      const uniquePGs = Array.from<{ pg_name: string; pg_id: number }>(
        new Set(
          list.data.map((pg: MasterPG) => {
            if (pg.status === PGStatus.ACTIVE) {
              return { pg_name: pg.name.toUpperCase(), pg_id: pg.id };
            }
          })
        )
      ).map((item) => ({
        label: item.pg_name,
        value: item.pg_id.toString(),
      }));
      setOptionsDataPaymentGateway(uniquePGs);
    } catch (err: any) {
      toast({
        description: err.response.data.toString(),
        ...defaultErrorToastProps,
      });
    }
  };

  async function getListTransaction() {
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
    setLoading(true);
    setIsLoadedDataInit(false);
    try {
      const response = await axios.get('/settlement/settlement', {
        params: {
          limit,
          page: page + 1, // Backend expects 1-based pagination
          method_type: queryMethod || undefined,
          start_date: moment(range_date[0]).format('YYYY-MM-DD'),
          end_date: moment(range_date[1]).format('YYYY-MM-DD'),
          pg_id: queryPg ? parseInt(queryPg) : undefined,
          status: queryStatus || undefined,
        },
      });
      // Handle the backend response structure properly
      if (response.data.success) {
        setListTransaction({
          total: response.data.pagination.total,
          data: response.data.data,
        });
      } else {
        setListTransaction(response.data);
      }

      if (response.data.data.length === 0) {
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
      setIsLoadedDataInit(true);
    }
  }

  function setCancelationData(data: Record<string, any>) {
    setCancelData(data);
    setModalCancel(true);
  }

  // Poll settlement status until it becomes CANCELLED
  async function pollSettlementStatus(
    settlementId: number,
    maxAttempts = 60,
    interval = 2000
  ): Promise<boolean> {
    for (let attempt = 0; attempt < maxAttempts; attempt++) {
      try {
        const response = await axios.get(`/settlement/${settlementId}`);
        if (response.data.success && response.data.data.status === 'CANCELLED') {
          return true;
        }
        // Wait before next poll
        await new Promise((resolve) => setTimeout(resolve, interval));
      } catch {
        // Continue polling even if there's an error
        await new Promise((resolve) => setTimeout(resolve, interval));
      }
    }
    return false;
  }

  async function cancelSettlement() {
    setCancelLoading(true);
    setCancelStatus('cancelling');

    try {
      const result = (await axios.post('/cancel-settlement', cancel_data)).data;

      if (result.success) {
        // Start polling for status update
        setCancelStatus('waiting');

        const settlementId = (cancel_data as any).settlementId;
        const isCancelled = await pollSettlementStatus(settlementId);

        if (isCancelled) {
          setCancelStatus('success');
          toast({
            ...defaultSuccessToastProps,
            description: 'Settlement cancelled successfully',
          });

          // Wait a moment to show success state before closing
          await new Promise((resolve) => setTimeout(resolve, 1000));

          setModalCancel(false);
          setCancelData({});
          setCancelStatus('idle');

          // Refresh the list
          getListTransaction();
        } else {
          setCancelStatus('error');
          toast({
            ...defaultErrorToastProps,
            description: 'Cancellation sent but status update timed out. Please refresh the page.',
          });
        }
      } else {
        setCancelStatus('error');
        toast({
          ...defaultErrorToastProps,
          description: result.message || 'Failed to cancel settlement',
        });
      }
    } catch (error: any) {
      setCancelStatus('error');
      toast({
        ...defaultErrorToastProps,
        description:
          error?.response?.data?.message ||
          error?.response?.data?.toString() ||
          'Failed to cancel settlement.',
      });
    } finally {
      setCancelLoading(false);
      // Reset status after a delay if error
      if (cancelStatus === 'error') {
        setTimeout(() => setCancelStatus('idle'), 3000);
      }
    }
  }

  useEffect(() => {
    getListPg();
    getListTransaction();
    setIsLoadedDataInit(true);
  }, []);

  useEffect(() => {
    if (isLoadedDataInit) {
      getListTransaction();
    }
  }, [page, limit]);

  useEffect(() => {
    if (isLoadedDataInit) {
      getListTransaction();
    }
  }, [queryMethod, queryStatus, queryPg]);

  useEffect(() => {
    if (isLoadedDataInit) {
      if (range_date.length < 2) {
        return;
      }

      const start_date = range_date[0];
      const end_date = moment(range_date[1]);
      end_date.set({ h: 23, m: 59, s: 59 });

      const diff_day = end_date.diff(start_date, 'days');

      if (diff_day >= 90) {
        toast({
          description: 'Date cannot over than 3 month',
          ...defaultErrorToastProps,
        });
        setPage(0);
        setListTransaction({
          total: 0,
          data: [],
        });
        return;
      }

      setPage(0);
      getListTransaction();
    }
  }, [range_date]);

  return (
    <TemplateAuth admin={props.admin}>
      <Flex direction={'column'} gap={'20px'}>
        <PageStep
          items={[
            {
              label: 'Settlement',
              href: '/main/settlement',
            },
            {
              label: 'Records',
            },
          ]}
        />
        <Flex w={'100%'} justify={'space-between'}>
          <Text fontSize={'1.9em'} fontWeight={900}>
            Settlement
          </Text>
          {pathname === '/main/settlement' && (
            <AButton
              border={'1px'}
              borderColor={'#0085E4'}
              color={'#0085E4'}
              borderRadius={'full'}
              bg={'white'}
              onClick={() => router.push('/main/settlement/records')}
            >
              <Flex direction={'row'} gap={'8px'} alignItems={'center'}>
                <RecordsIcon />
                <Text>Settlement Records</Text>
              </Flex>
            </AButton>
          )}
        </Flex>
        {/* Settlement in Progress Component */}
        <SettlementInProgress
          onRefresh={() => {
            getListTransaction();
          }}
          onCancel={(settlementId) => {
            // Handle settlement cancellation
            console.log('Canceling settlement:', settlementId);
          }}
        />

        <ShadowContainer p={0}>
          <Flex direction={'column'} w={'100%'} gap={'12px'}>
            <Flex p={'12px'} align={'center'} gap={'10px'}>
              <TableSearchFilter
                query={queryPg}
                onQueryChange={setQueryPg}
                onDatesChange={setRangeDate}
                dates={range_date}
                enabledDropdownFilter={true}
                placeholder={'Select PG'}
                options={optionsDataPaymentGateway}
                disabledDateFilter={true}
                clearValue={queryPg === null}
              />
              <TableSearchFilter
                query={queryMethod}
                onQueryChange={setQueryMethod}
                onDatesChange={setRangeDate}
                dates={range_date}
                enabledDropdownFilter={true}
                placeholder={'Select Source'}
                options={optionsMethod}
                disabledDateFilter={true}
                clearValue={queryMethod === ''}
              />
              <TableSearchFilter
                query={queryStatus}
                onQueryChange={setQueryStatus}
                onDatesChange={setRangeDate}
                dates={range_date}
                enabledDropdownFilter={true}
                placeholder={'Select Status'}
                options={optionsStatus}
                clearValue={queryStatus === ''}
              />
            </Flex>
            <Flex borderRadius={'12px'} bg={'#FFF'} direction={'column'} gap={'12px'}>
              <XTable
                loading={loading}
                data={{
                  header: [
                    {
                      label: 'Date Created',
                      key: 'created_at',
                      renderValue(trx: Settlement) {
                        return moment(trx.created_at).format('YYYY-MM-DD HH:mm');
                      },
                    },
                    {
                      label: 'Success Date',
                      key: 'created_at',
                      renderValue(trx: Settlement) {
                        if (trx.status === 'DONE') {
                          return moment(trx.updated_at).format('YYYY-MM-DD HH:mm');
                        } else {
                          return '-';
                        }
                      },
                    },
                    {
                      label: 'Order By',
                      key: 'order_by',
                      renderValue(trx: Settlement) {
                        return trx.admin.name;
                      },
                    },
                    {
                      label: 'File Name',
                      key: 'file_name',
                      renderValue(trx: Settlement) {
                        return trx.file_name || '-';
                      },
                    },
                    {
                      label: 'Total Amount (IDR)',
                      key: 'amount',
                      renderValue(trx: Settlement) {
                        return formatRupiah(trx.total_amount);
                      },
                    },
                    {
                      label: 'Status',
                      key: 'status',
                      renderValue(trx: Settlement) {
                        if (trx.status === 'DONE') {
                          return (
                            <Badge
                              bg={'green.100'}
                              borderRadius={'base'}
                              px={2}
                              py={1}
                              color={'green'}
                            >
                              {trx.status}
                            </Badge>
                          );
                        }
                        if (trx.status.includes('PROCESS')) {
                          return (
                            <Badge
                              bg={'orange.100'}
                              borderRadius={'base'}
                              px={2}
                              py={1}
                              color={'orange'}
                            >
                              {trx.status}
                            </Badge>
                          );
                        }
                        if (trx.status === 'INITIAL') {
                          return (
                            <Badge
                              bg={'gray.100'}
                              borderRadius={'base'}
                              px={2}
                              py={1}
                              color={'gray'}
                            >
                              {trx.status}
                            </Badge>
                          );
                        }
                        if (trx.status === 'CANCELLED') {
                          return (
                            <Badge bg={'red.100'} borderRadius={'base'} px={2} py={1} color={'red'}>
                              {trx.status}
                            </Badge>
                          );
                        }
                        return (
                          <Badge bg={'red.100'} borderRadius={'base'} px={2} py={1} color={'red'}>
                            {trx.status}
                          </Badge>
                        );
                      },
                    },
                    {
                      label: 'Entries',
                      key: 'entries',
                      renderValue(trx: Settlement) {
                        return trx.total_records_all;
                      },
                    },
                    {
                      label: 'Source',
                      key: 'method_type',
                      renderValue(trx: Settlement) {
                        return trx.method_type;
                      },
                    },
                    {
                      label: 'PG Name',
                      key: 'pg_name',
                      renderValue(trx: Settlement) {
                        return trx.pg ? trx.pg.name : '-';
                      },
                    },
                    {
                      label: 'Note',
                      key: 'note',
                      renderValue(trx: Settlement) {
                        const maxLength = 150; // Set your desired max length
                        const description = trx.notes || ''; // Assuming `notes` is the field you want to display
                        // If description length is greater than maxLength, insert a line break
                        if (description.length > maxLength) {
                          const part1 = description.slice(0, maxLength);
                          const part2 = description.slice(maxLength);
                          // If you're setting this in JSX, you might need to use an array or React.Fragment
                          return (
                            <Tag>
                              {part1}
                              <br />
                              {part2}
                            </Tag>
                          ); // Use appropriate JSX tags for line breaks
                        }
                        return <Tag>{description}</Tag>; // No need to wrap in a Tag if it's short enough
                      },
                    },
                    {
                      label: 'Action',
                      key: 'action',
                      renderValue(trx: Settlement) {
                        return (
                          <AButton
                            onClick={() =>
                              setCancelationData({ pgCode: trx.pg.pg_code, settlementId: trx.id })
                            }
                            isDisabled={
                              trx.status === 'CANCELLED' ||
                              trx.status === 'INITIAL' ||
                              trx.status === 'DONE'
                            }
                            gap={'4px'}
                            bg={trx.status !== 'CANCELLED' ? '#0085E4' : '#D4D4D4'}
                            rounded={'full'}
                            py={'6px'}
                            px={'16px'}
                          >
                            {trx.status !== 'CANCELLED' && (
                              <FiXCircle width={'15px'} height={'15px'} />
                            )}
                            <Text fontSize={'12px'} color={'white'}>
                              {trx.status !== 'CANCELLED' ? 'Cancel Settlement' : 'Cancelled'}
                            </Text>
                          </AButton>
                        );
                      },
                    },
                  ],
                  data: list_transaction.data,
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
          </Flex>
        </ShadowContainer>
      </Flex>
      <Modal isOpen={modalCancel} onClose={() => setModalCancel(false)}>
        <ModalOverlay />
        <ModalContent>
          <ModalHeader fontSize={'24px'} color={'#6E7191'} fontWeight={'bold'}>
            Cancel Settlement
          </ModalHeader>
          <ModalBody p={'20px'}>
            {cancelStatus === 'idle' && (
              <Text fontSize={'17px'} textAlign={'left'}>
                This action will stop the settlement process and update the settlement status to
                Cancelled. This action cannot be undone.
              </Text>
            )}

            {cancelStatus === 'cancelling' && (
              <Flex direction="column" align="center" gap={4} py={4}>
                <Spinner
                  thickness="4px"
                  speed="0.65s"
                  emptyColor="gray.200"
                  color="blue.500"
                  size="xl"
                />
                <Text fontSize="md" color="gray.600" fontWeight="500">
                  Sending cancellation request...
                </Text>
              </Flex>
            )}

            {cancelStatus === 'waiting' && (
              <Flex direction="column" align="center" gap={4} py={4}>
                <Flex position="relative">
                  <Spinner
                    thickness="4px"
                    speed="1s"
                    emptyColor="gray.200"
                    color="orange.400"
                    size="xl"
                  />
                </Flex>
                <Text fontSize="md" color="orange.600" fontWeight="500">
                  Waiting for settlement to be cancelled...
                </Text>
                <Text fontSize="sm" color="gray.500">
                  This may take a few moments
                </Text>
              </Flex>
            )}

            {cancelStatus === 'success' && (
              <Flex direction="column" align="center" gap={4} py={4}>
                <Flex
                  w="60px"
                  h="60px"
                  borderRadius="full"
                  bg="green.100"
                  align="center"
                  justify="center"
                >
                  <svg width="32" height="32" viewBox="0 0 24 24" fill="none">
                    <path
                      d="M5 12l5 5L20 7"
                      stroke="#10B981"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </Flex>
                <Text fontSize="lg" color="green.600" fontWeight="600">
                  Settlement Cancelled Successfully!
                </Text>
              </Flex>
            )}

            {cancelStatus === 'error' && (
              <Flex direction="column" align="center" gap={4} py={4}>
                <Flex
                  w="60px"
                  h="60px"
                  borderRadius="full"
                  bg="red.100"
                  align="center"
                  justify="center"
                >
                  <FiXCircle size={32} color="#EF4444" />
                </Flex>
                <Text fontSize="lg" color="red.600" fontWeight="600">
                  Cancellation Failed
                </Text>
                <Text fontSize="sm" color="gray.500">
                  Please try again or contact support
                </Text>
              </Flex>
            )}
          </ModalBody>
          {cancelStatus === 'idle' && (
            <ModalFooter w={'full'}>
              <Flex gap={'24px'} w={'full'}>
                <AButton
                  py={'13px'}
                  w={'100%'}
                  textAlign={'center'}
                  bg={'transparent'}
                  border={'1px'}
                  borderColor={'#8080808C'}
                  color={'#8080808C'}
                  onClick={() => setModalCancel(false)}
                >
                  Go Back
                </AButton>
                <AButton
                  py={'13px'}
                  w={'100%'}
                  textAlign={'center'}
                  onClick={() => cancelSettlement()}
                  isLoading={cancelLoading}
                  bg="red.500"
                  _hover={{ bg: 'red.600' }}
                >
                  Yes, Cancel Settlement
                </AButton>
              </Flex>
            </ModalFooter>
          )}

          {(cancelStatus === 'cancelling' || cancelStatus === 'waiting') && (
            <ModalFooter w={'full'}>
              <Text fontSize="sm" color="gray.400" textAlign="center" w="full">
                Please wait... Do not close this window.
              </Text>
            </ModalFooter>
          )}

          {cancelStatus === 'error' && (
            <ModalFooter w={'full'}>
              <Flex gap={'24px'} w={'full'}>
                <AButton
                  py={'13px'}
                  w={'100%'}
                  textAlign={'center'}
                  bg={'transparent'}
                  border={'1px'}
                  borderColor={'#8080808C'}
                  color={'#8080808C'}
                  onClick={() => {
                    setModalCancel(false);
                    setCancelStatus('idle');
                  }}
                >
                  Close
                </AButton>
                <AButton
                  py={'13px'}
                  w={'100%'}
                  textAlign={'center'}
                  onClick={() => cancelSettlement()}
                  isLoading={cancelLoading}
                >
                  Try Again
                </AButton>
              </Flex>
            </ModalFooter>
          )}
        </ModalContent>
      </Modal>
    </TemplateAuth>
  );
}
