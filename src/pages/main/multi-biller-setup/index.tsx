import { AButton } from '@/components/button/AButton';
import { OptionData } from '@/components/form/interface';
import { PageStep } from '@/components/page-step/PageStep';
import { Pagination } from '@/components/pagination/Pagination';
import { ShadowContainer } from '@/components/shadow-container/ShadowContainer';
import { TableSearchFilter } from '@/components/table-search-filter/TableSearchFilter';
import { XTable } from '@/components/table/XTable';
import { TemplateAuth } from '@/template-auth';
import { defaultErrorToastProps, IPagination } from '@/util';
import {
  Badge,
  Flex,
  Text,
  useToast
} from '@chakra-ui/react';
import axios from 'axios';
import { AssignPaymentMethod, BillerStatus } from 'data-design/src/entity/AssignPaymentMethod.entity';
import { MasterPG } from 'data-design/src/entity/MasterPG.entity';
import moment from 'moment';
import { useEffect, useState } from 'react';
import { useDebounce } from 'use-debounce';
import {
  generateGetServerSideProps,
  WithAdminPageProps,
} from '../../../../cookies.util';

export const getServerSideProps = generateGetServerSideProps('setup-biller');

export default function (props: WithAdminPageProps) {
  const toast = useToast();
  const [loading, setLoading] = useState<boolean>(false);
  const [range_date, setRangeDate] = useState<Date[]>([
    moment().startOf('month').toDate(),
    moment().endOf('month').toDate(),
  ]);
  const [biller, setBiller] = useState<
    IPagination<AssignPaymentMethod>
  >({
    total: 0,
    data: [],
  });
  const [page, setPage] = useState<number>(0);
  const [limit, setLimit] = useState<number>(10);
  const total_page = Math.ceil(biller.total / limit);

  const [q, setQ] = useState<string>('');
  const [searchQuery] = useDebounce(q, 500)

  const [dataPaymentGateway, setDataPaymentGateway] = useState<string>('');
  const [optionsDataPaymentGateway, setOptionsDataPaymentGateway] = useState<OptionData[]>([]);

  const [dataStatus, setDataStatus] = useState<string>('');
  const [optionsDataStatus] = useState<OptionData[]>([
    {
      label: 'Inactive',
      value: 'INACTIVE',
    },
    {
      label: 'Active',
      value: 'ACTIVE',
    },
  ]);

  const [dataType, setDataType] = useState<string>('');
  const [optionsDataType] = useState<OptionData[]>([
    {
      label: 'Transaction',
      value: 'TRANSACTION',
    },
    {
      label: 'Top Up',
      value: 'TOP_UP',
    },
    {
      label: 'Transfer',
      value: 'TRANSFER',
    },
    {
      label: 'Transfer VA',
      value: 'TRANSFER_VA',
    },
    {
      label: 'Withdraw',
      value: 'WITHDRAW',
    }
  ]);

  async function getListBiller(resetPage = false) {
    setLoading(true);
    
    const currentPage = resetPage ? 0 : page;
    
    try {
      setBiller((await axios.get('/assign-payment-method', {
        params: {
          limit,
          offset: currentPage * limit,
          q: searchQuery,
          pg_id: dataPaymentGateway && Number(dataPaymentGateway),
          status: dataStatus,
          type: dataType
        }
      })).data);
      
      if (resetPage && page !== 0) {
        setPage(0);
      }
    } catch (err: any) {
      alert(err.response.data.toString());
    } finally {
      setLoading(false);
    }
  }

  async function getListBillerPG() {
    try {
      const response = await axios.get('/assign-payment-method-pg', {
        params: {
          limit: 1000,
          offset: 0,
        },
      });

      // setListMerchant(response.data);
      const pg_list: any = response.data;
      setOptionsDataPaymentGateway(
        Array.from(
          new Set(
            pg_list.data.map((pg: MasterPG) => ({
              label: pg.name,
              value: pg.id,
            })),
          ),
        ),
      );
    } catch (err: any) {
      toast({
        description: err.response.data.toString(),
        ...defaultErrorToastProps,
      });
    }
  }

  useEffect(() => {
    getListBillerPG();
  }, []);

  useEffect(() => {
    getListBiller(false);
  }, [page, limit]);

  useEffect(() => {
    getListBiller(true);
  }, [searchQuery, dataPaymentGateway, dataStatus, dataType]);

  return (
    <TemplateAuth admin={props.admin}>
      <Flex direction={'column'} gap={'20px'}>
        <PageStep
          items={[
            {
              label: 'Multi Biller',
            },
            {
              label: 'Setup Biller',
            },
          ]}
        />
        <Flex justify={'space-between'}>
          <Text fontSize={'1.9em'} fontWeight={900}>
            Setup Biller
          </Text>
          <AButton onClick={() => window.location.href = `/main/multi-biller-setup/add`}>
            Setup Biller
          </AButton>
        </Flex>
        <ShadowContainer p={0}>
          <Flex direction={'column'} w={'100%'} gap={'12px'}>
            <Flex p={'12px'} align={'center'} gap={'10px'}>
              <TableSearchFilter
                query={q}
                onQueryChange={setQ}
                onDatesChange={setRangeDate}
                placeholder="Search Channel Name..."
                dates={range_date}
                disabledDateFilter={true}
                enableTooltip={true}
              />
              <TableSearchFilter
                query={dataPaymentGateway}
                onQueryChange={setDataPaymentGateway}
                onDatesChange={setRangeDate}
                dates={range_date}
                enabledDropdownFilter={true}
                placeholder={'Select PG...'}
                options={optionsDataPaymentGateway}
                disabledDateFilter={true}
                clearValue={dataPaymentGateway === ''}
              />
              <TableSearchFilter
                query={dataStatus}
                onQueryChange={setDataStatus}
                onDatesChange={setRangeDate}
                dates={range_date}
                enabledDropdownFilter={true}
                placeholder={'Select Status...'}
                options={optionsDataStatus}
                disabledDateFilter={true}
                clearValue={dataStatus === ''}
              />
              <TableSearchFilter
                query={dataType}
                onQueryChange={setDataType}
                onDatesChange={setRangeDate}
                dates={range_date}
                enabledDropdownFilter={true}
                placeholder={'Select Type...'}
                options={optionsDataType}
                disabledDateFilter={true}
                clearValue={dataType === ''}
              />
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
                      label: 'ID',
                      key: 'id'
                    }, {
                      label: 'Channel Name',
                      key: 'channel_name',
                      renderValue(row: AssignPaymentMethod) {
                        return row.channel.name
                      },
                    }, {
                      label: 'Payment Gateway',
                      key: 'payment_gateway',
                      renderValue(row: AssignPaymentMethod) {
                        return row.pg.name
                      },
                    }, {
                      label: 'Group Channel',
                      key: 'channel_group',
                      renderValue(row: AssignPaymentMethod) {
                        return row.channel.group.replace(/_/g, ' ');
                      },
                    }, {
                      label: 'Biller Status',
                      key: 'status',
                      renderValue(row: AssignPaymentMethod) {
                        if (row.status == BillerStatus.INACTIVE) {
                          return <Badge colorScheme="red">Inactive</Badge>;
                        } else {
                          return <Badge colorScheme="green">Active</Badge>;
                        }
                      }
                    }, {
                      label: 'Type',
                      key: 'type',
                      renderValue(row: AssignPaymentMethod) {
                        return row.type.replace(/_/g, ' ');
                      }
                    }, {
                      label: 'Action',
                      key: 'action',
                      renderValue(row: AssignPaymentMethod) {
                        return (
                          <Text
                            textColor={'#2394E5'}
                            fontWeight={700}
                            fontSize={'14px'}
                            cursor={'pointer'}
                            onClick={(event) => {
                              event.stopPropagation();
                              window.location.href = `/main/multi-biller-setup/${row.id}`;
                            }}
                          >
                            Edit
                          </Text>
                        )
                      },
                    }
                  ],
                  data: biller.data,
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
