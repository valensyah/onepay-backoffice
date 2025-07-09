import { AButton } from '@/components/button/AButton';
import { OptionData } from '@/components/form/interface';
import { currencyFormatter } from '@/components/input-number';
import { PageStep } from '@/components/page-step/PageStep';
import { Pagination } from '@/components/pagination/Pagination';
import { ShadowContainer } from '@/components/shadow-container/ShadowContainer';
import { TableSearchFilter } from '@/components/table-search-filter/TableSearchFilter';
import { XTable } from '@/components/table/XTable';
import { TemplateAuth } from '@/template-auth';
import { defaultErrorToastProps, IPagination } from '@/util';
import { RecordsIcon } from '@/components/icons/RecordsIcon';
import { SettlementInProgress } from '@/components/settlement/SettlementInProgress';
import { DateFilter } from '@/components/table-search-filter/DateFilter';
import {
  Badge,
  Flex,
  Text,
  useToast,
} from '@chakra-ui/react';
import axios from 'axios';
import { Settlement } from 'data-design/src/entity/Settlement.entity';
import { MasterPG, PGStatus } from 'data-design/src/entity/MasterPG.entity';
import moment from 'moment';
import { useRouter } from 'next/router';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { generateGetServerSideProps, WithAdminPageProps } from '../../../../cookies.util';

export const getServerSideProps = generateGetServerSideProps('Settlement');

export default function (props: WithAdminPageProps) {
  const [isLoadedDataInit, setIsLoadedDataInit] = useState(false);
  const router = useRouter();
  const [loading, setLoading] = useState<boolean>(false);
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
  const [range_date, setRangeDate] = useState<Date[]>([moment().startOf('month').toDate(), moment().endOf('month').toDate()]);
  const total_page = Math.ceil((list_transaction.total || 0) / limit);
  const toast = useToast();
  const pathname = usePathname();


  const handleError = (error: any) => {
    let errorMessage = 'An unexpected error occurred. Please try again later.';

    if (axios.isAxiosError(error)) {
      if (error.response) {
        const errorData = error.response.data;

        const errorFiles = errorData.details?.files;
        if (errorFiles?.length) {
          errorFiles.forEach(async (fileUrl: string, index: number) => {
            try {
              const fileResponse = await axios.get(fileUrl, {
                responseType: 'blob',
                timeout: 30000,
              });

              const url = window.URL.createObjectURL(new Blob([fileResponse.data]));
              const link = document.createElement('a');
              link.href = url;
              const filename =
                fileUrl.split('/').pop()?.split('?')[0] || `settlement-${index + 1}.zip`;
              link.setAttribute('download', filename);
              document.body.appendChild(link);
              link.click();
              link.parentNode?.removeChild(link);
              window.URL.revokeObjectURL(url);
            } catch (downloadError) {
              console.error(`Error downloading file ${index + 1}:`, downloadError);
            }
          });
        }

        if (errorData.code === 'ERROR') {
          errorMessage = errorData.message;
          if (errorData.details) {
            if (typeof errorData.details === 'string') {
              errorMessage += `: ${errorData.details}`;
            } else if (errorData.details.totalProcessed) {
              errorMessage += ` (${errorData.details.successCount} succeeded, ${errorData.details.failedCount} failed)`;
            }
          }
        } else {
          errorMessage = errorData.message || error.response.statusText;
        }
      } else if (error.request) {
        errorMessage =
          'No response received from the server. Please check your network connection.';
      } else {
        errorMessage = error.message;
      }
    } else if (error instanceof Error) {
      errorMessage = error.message;
    }

    console.error(`Error: ${errorMessage}`);
    toast({
      description: errorMessage,
      ...defaultErrorToastProps,
    });
  };

  const getListPg = async () => {
    try {
      const response = await axios.get('/assign-payment-method-pg', {
        params: {
          limit: 1000,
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

  // useEffect(() => {
  //   if (!queryPg) {
  //     const today = new Date();
  //     setRangeDate([today, today]);
  //   }
  // }, [queryPg]);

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
                        return trx.created_at
                          ? moment(trx.created_at).format('YYYY-MM-DD HH:mm')
                          : '-';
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
                        return currencyFormatter.format(trx.total_amount);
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
                        return currencyFormatter.format(trx.total_fee);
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
                        return trx.notes;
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
    </TemplateAuth>
  );
}
