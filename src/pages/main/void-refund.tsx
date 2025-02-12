import { AButton } from '@/components/button/AButton';
import { DashboardCard } from '@/components/dashboard-card/DashboardCard';
import { XForm } from '@/components/form/XForm';
import { currencyFormatter, numberFormatter } from '@/components/input-number';
import { PageStep } from '@/components/page-step/PageStep';
import { Pagination } from '@/components/pagination/Pagination';
import { ShadowContainer } from '@/components/shadow-container/ShadowContainer';
import { TableSearchFilter } from '@/components/table-search-filter/TableSearchFilter';
import { XTable } from '@/components/table/XTable';
import { TemplateAuth } from '@/template-auth';
import { IPagination, openExcelBuffer } from '@/util';
import { Flex, Image, Skeleton, Text } from '@chakra-ui/react';
import axios from 'axios';
import { VoidRefund } from 'data-design/src/entity/VoidRefund.entity';
import moment from 'moment';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import { generateGetServerSideProps, initAuthorizationToken, useTokenCookie, WithAdminPageProps } from '../../../cookies.util';
import { Transaction } from 'data-design/src/entity/Transaction.entity';

export const getServerSideProps = generateGetServerSideProps('Void & Refund');

export namespace VoidRefundData {
  export interface SummaryVoidRefund {
    void_today: number
    void_total: number
    refund_today: number
    refund_total: number
  }
}

export default function(props: WithAdminPageProps) {
  const router = useRouter();
  const { type } = router.query;
  const [loading, setLoading] = useState<boolean>(false);
  const [list_transaction, setListVoidRefund] = useState<IPagination<Transaction>>({
    total: 0,
    data: []
  });
  const [summary, setSummary] = useState<VoidRefundData.SummaryVoidRefund>({
    void_today: 0,
    void_total: 0,
    refund_today: 0,
    refund_total: 0
  });
  const [page, setPage] = useState<number>(0);
  const [limit, setLimit] = useState<number>(10);
  const [q, setQ] = useState<string>('');
  const [range_date, setRangeDate] = useState<Date[]>([
    moment().startOf('month').toDate(),
    moment().endOf('month').toDate()
  ]);
  const total_page = Math.ceil(list_transaction.total / limit);

  async function getListVoidRefund() {
    setLoading(true);
    try {
      setListVoidRefund((await axios.get('/void-refund', {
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

  async function init() {
    setLoading(true);
    try {
      setSummary((await axios.get('/summary/void-refund')).data);
    } catch (err: any) {
      alert(err.response.data.toString());
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    init();
  }, []);

  useEffect(() => {
    getListVoidRefund();
  }, [page, limit]);

  useEffect(() => {
    setPage(0)
    getListVoidRefund()
  }, [q])


  useEffect(() => {
    if (range_date.length < 2) {
      return;
    }
    getListVoidRefund();
  }, [range_date]);

  return (
    <TemplateAuth
      admin={props.admin}>
      <Flex
        direction={'column'}
        gap={'20px'}>
        <PageStep
          items={[{
            label: 'Void & Refund'
          }]} />
        <Flex
          justify={'space-between'}>
          <Text
            fontSize={'1.9em'}
            color={'white'}
            fontWeight={900}>
            Void & Refund
          </Text>
        </Flex>
        <Flex gap={'18px'}>
          <DashboardCard
            leftAlign
            title={'Today Void'}
            description={numberFormatter.format(summary.void_today)}
            cleanBg
            bgColor={'#FFE5E5'} />
          <DashboardCard
            leftAlign
            title={'Total Void'}
            description={numberFormatter.format(summary.void_total)}
            cleanBg
            bgColor={'#FFE5E5'} />
          <DashboardCard
            leftAlign
            title={'Today Refund'}
            description={numberFormatter.format(summary.refund_today)}
            cleanBg
            bgColor={'#FFF8E5'} />
          <DashboardCard
            leftAlign
            title={'Total Refund'}
            description={numberFormatter.format(summary.refund_total)}
            cleanBg
            bgColor={'#FFF8E5'} />
        </Flex>
        <ShadowContainer
          p={0}>
          <Flex
            direction={'column'}
            w={'100%'}
            gap={'12px'}>
            <Flex
              p={'12px'}
              justify={'space-between'}
              align={'center'}>
              <TableSearchFilter
                query={q}
                onQueryChange={setQ}
                dates={range_date}
                onDatesChange={setRangeDate} />
              <AButton>
                Export
              </AButton>
            </Flex>
            <Flex
              borderRadius={'12px'}
              bg={'#FFF'}
              direction={'column'}
              gap={'12px'}>
              <XTable loading={loading} data={{
                onRowClick(row: Transaction) {
                  window.location.href = `/main/transaction/${row.id}`;
                },
                header: [{
                  label: 'Ref ID',
                  key: 'id'
                }, {
                  label: 'Merchant',
                  key: 'merchant',
                  renderValue(transaction: Transaction) {
                    return transaction.merchant.name;
                  }
                }, {
                  label: 'Email',
                  key: 'email',
                  renderValue(transaction: Transaction) {
                    return transaction.merchant.email;
                  }
                }, {
                  label: 'Amount',
                  key: 'amount',
                  renderValue(transaction: Transaction) {
                    return currencyFormatter.format(transaction.amount);
                  }
                }, {
                  label: 'Submit Date',
                  key: 'submit-date',
                  renderValue(transaction: Transaction) {
                    return moment(transaction.updated_at).format('DD-MM-YYYY HH:mm:ss');
                  }
                }, {
                  label: 'Type',
                  key: 'type',
                  renderValue(transaction: Transaction) {
                    return transaction.type;
                  }
                }],
                data: list_transaction.data
              }} />
              <Flex
                p={'12px 18px'}>
                <Pagination
                  page={page}
                  numberOfPages={total_page}
                  limit={limit}
                  onLimitChange={setLimit}
                  onPageChange={setPage} />
              </Flex>
            </Flex>
          </Flex>
        </ShadowContainer>
      </Flex>
    </TemplateAuth>
  );
}
