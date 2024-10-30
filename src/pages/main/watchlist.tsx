import { AButton } from '@/components/button/AButton';
import { XForm } from '@/components/form/XForm';
import { TemplateAuth } from '@/template-auth';
import {
  Box,
  Flex,
  Text,
  Image,
  Checkbox,
  useDisclosure,
  Portal,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalCloseButton,
  ModalBody,
  ModalFooter,
  Link,
} from '@chakra-ui/react';
import axios from 'axios';
import { useEffect, useState } from 'react';
import {
  generateGetServerSideProps,
  WithAdminPageProps,
} from '../../../cookies.util';
import { PageStep } from '@/components/page-step/PageStep';
import { ShadowContainer } from '@/components/shadow-container/ShadowContainer';
import { TabGeneral } from '@/components/tab-general/TabGeneral';
import { RolePermission } from 'data-design/src/entity/RolePermission.entity';
import { IPagination } from '@/util';
import { TableSearchFilter } from '@/components/table-search-filter/TableSearchFilter';
import { XTable } from '@/components/table/XTable';
import { Merchant } from 'data-design/src/entity/Merchant.entity';
import { Pagination } from '@/components/pagination/Pagination';
import { useRouter } from 'next/router';
import NotFoundPage from '../400';
import moment from 'moment';
import { Transaction } from 'data-design/src/entity/Transaction.entity';
export const getServerSideProps = generateGetServerSideProps('Watch List');

export namespace FdsDTO {
  export interface FdsUpdateRequestData {
    max_daily: number;
    max_monthly: number;
    velocity_direct_debit_seconds: number;
  }

  export interface fdsDefaultData {
    merchant_frequency_increase_rate: number | undefined;
    merchant_volume_daily: string | undefined;
    merchant_volume_increase_rate: number | undefined;
    merchant_volume_monthly: number | undefined;
    customer_frequency_hourly: number | undefined;
    customer_frequency_increase_rate: number | undefined;
    customer_valume_daily: number | undefined;
    customer_volume_increase_rate: number | undefined;
    customer_velocity: number | undefined;
    customer_location_whitelist: string | undefined;
  }
}

export default function (props: WithAdminPageProps) {
  const router = useRouter();
  const [loading, setLoading] = useState<boolean>(false);
  const [list_transaction, setListTransaction] = useState<IPagination<Transaction>>({
    total: 0,
    data: []
  });
  const [page, setPage] = useState<number>(0);
  const [limit, setLimit] = useState<number>(10);
  const total_page = Math.ceil(list_transaction.total / limit);
  const { type } = router.query;
  const ModalChangeFDS = useDisclosure();
  const [q, setQ] = useState<string>('');
  const [range_date, setRangeDate] = useState<Date[]>([
    moment().startOf('month').toDate(),
    moment().endOf('month').toDate()
  ]);
  const FRAUD_VARIABLE = 95;

  async function getListTransaction() {
    setLoading(true);
    try {
      setListTransaction((await axios.get('/watchlist', {
        params: {
          limit,
          offset: page * limit,
          type,
          start_date: range_date[0],
          end_date: range_date[1],
          id: q
        }
      })).data);
    } catch (err: any) {
      alert(err.response.data.toString());
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    getListTransaction();
  }, [page, limit]);

  return (
    <TemplateAuth admin={props.admin}>
      <Flex direction={'column'} gap={'20px'}>
        <PageStep
          items={[
            {
              label: 'Watchlist',
            },
          ]}
        />
        <Text fontSize={'1.9em'} fontWeight={900} color={'white'}>
          Watchlist
        </Text>
        <ShadowContainer p={0}>
          <Flex direction={'column'} w={'100%'} gap={'12px'}>
            <Flex p={'12px'} justify={'space-between'} align={'center'}>
              <TableSearchFilter
                dates={[]}
                onDatesChange={() => {}}
                query={''}
                onQueryChange={() => {}}
              />
              <AButton>Export</AButton>
            </Flex>
            <XTable
              loading={loading}
              data={{
                header: [
                  {
                    label: 'Fraud Status',
                    key: 'status',
                    renderValue(row: Transaction) {
                      return (
                        <Flex
                          bg={'#FFE5E5'}
                          maxWidth={'fit-content'}
                          p={'6px'}
                          color={'#FF3B3B'}
                        >
                          Fraud
                        </Flex>
                      );
                    },
                  },
                  {
                    label: 'Fraud Indicator (Merchant)',
                    key: 'merchant_fraud',
                    renderValue(row: Transaction) {
                      let merchant_fraud: Array<string> = [];

                      if (row.transaction_fds?.merchant_frequency_increase_rate) {
                        if (row.transaction_fds.merchant_frequency_increase_rate >= FRAUD_VARIABLE) {
                          merchant_fraud.push('Merchant frequency increase rate')
                        }
                      }
                      if (row.transaction_fds?.merchant_volume_daily) {
                        if (row.transaction_fds.merchant_volume_daily >= FRAUD_VARIABLE) {
                          merchant_fraud.push('Merchant volume daily')
                        }
                      }
                      if (row.transaction_fds?.merchant_volume_increase_rate) {
                        if (row.transaction_fds.merchant_volume_increase_rate >= FRAUD_VARIABLE) {
                          merchant_fraud.push('Merchant volume increase rate')
                        }
                      }
                      if (row.transaction_fds?.merchant_volume_monthly) {
                        if (row.transaction_fds.merchant_volume_monthly >= FRAUD_VARIABLE) {
                          merchant_fraud.push('Merchant volume monthly')
                        }
                      }
                      return (
                        merchant_fraud.map(i => `${i}`).join(', ')
                      );
                    },
                  },
                  {
                    label: 'Fraud Indicator (Customer)',
                    key: 'customer_fraud',
                    renderValue(row: Transaction) {
                      let customer_fraud: Array<string> = [];

                      if (row.transaction_fds?.customer_frequency_hourly) {
                        if (row.transaction_fds.customer_frequency_hourly >= FRAUD_VARIABLE) {
                          customer_fraud.push('Customer frequency hourly')
                        }
                      }
                      if (row.transaction_fds?.customer_frequency_increase_rate) {
                        if (row.transaction_fds.customer_frequency_increase_rate >= FRAUD_VARIABLE) {
                          customer_fraud.push('Customer frequency increase rate')
                        }
                      }
                      if (row.transaction_fds?.customer_valume_daily) {
                        if (row.transaction_fds.customer_valume_daily >= FRAUD_VARIABLE) {
                          customer_fraud.push('Customer volume daily')
                        }
                      }
                      if (row.transaction_fds?.customer_volume_increase_rate) {
                        if (row.transaction_fds.customer_volume_increase_rate >= FRAUD_VARIABLE) {
                          customer_fraud.push('Customer volume increase rate')
                        }
                      }
                      if (row.transaction_fds?.customer_velocity) {
                        if (row.transaction_fds.customer_velocity >= FRAUD_VARIABLE) {
                          customer_fraud.push('Customer velocity')
                        }
                      }
                      if (row.transaction_fds?.customer_location_whitelist) {
                        if (row.transaction_fds.customer_location_whitelist >= FRAUD_VARIABLE) {
                          customer_fraud.push('Customer location whitelist')
                        }
                      }
                      return (
                        customer_fraud.map(i => `${i}`).join(', ')
                      );
                    },
                  },
                  {
                    label: 'Trx ID / Ref ID',
                    key: 'id',
                  },
                  {
                    label: 'Merchant',
                    key: 'id',
                    renderValue(row: Transaction) {
                      return (
                          <Link color="#0063F7" href={'merchant-production/' + row.merchant.id}>{row.merchant.name}</Link>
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
        </ShadowContainer>
      </Flex>
    </TemplateAuth>
  );
}
