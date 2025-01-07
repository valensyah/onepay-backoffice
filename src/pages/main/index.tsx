import { LatestVerifiedMerchantItem } from '@/components/components-dashboard/LatestVerifiedMerchantItem';
import { DashboardCard } from '@/components/dashboard-card/DashboardCard';
import { PageStep } from '@/components/page-step/PageStep';
import { ShadowContainer } from '@/components/shadow-container/ShadowContainer';
import { TemplateAuth } from '@/template-auth';
import { Flex, Link, Text } from '@chakra-ui/react';
import { useEffect, useState } from 'react';
import { generateGetServerSideProps, WithAdminPageProps } from '../../../cookies.util';
import axios from 'axios';
import moment from 'moment';
import { DashboardData } from '@/components/main/interface';
import { XInputRangeDate } from '@/components/form/input/XInputRangeDate';
import TotalRecordCard from '@/components/main/total-report-card';
import TotalTransactionCard from '@/components/main/total-transaction-card';
import TransactionCard from '@/components/main/total-transaction-card';
import PaymentStatCard from '@/components/main/payment-stat-card';
import WarningAccordion from '@/components/main/warning-accordion';
export const getServerSideProps = generateGetServerSideProps('Dashboard');


export default function (props: WithAdminPageProps) {
  const [loading, setLoading] = useState<boolean>(false);
  const [data, setData] = useState<DashboardData.SummaryDashboard>({
    total_merchant_balance: 0,
    transaction_by_payment_type: [],
    daily_transaction: [],
    latest_verified_merchant: [],
    count_verified_merchant: 0,
    total_transfer: { sum: null },
    dailyTrxResults: [],
    report_volume: { total_paid_amount: 0, total_settled_amount: 0, send_money_success_amount: 0 },
    count_transaction: { count_failed_transaction: 0, count_paid_transaction: 0, count_settled_transaction: 0, count_unpaid_transaction: 0 },
    count_transfer: { count_send_money_success: 0, count_send_money_on_process: 0, count_send_money_failed: 0 },
    is_limit: false,
    max_daily_amount: 0,
    pg_daily_stats: 0
  });
  const [range_date, setRangeDate] = useState<Date[]>([
    moment().startOf('month').toDate(),
    moment().endOf('month').toDate()
  ]);

  async function init() {
    setLoading(true);
    try {
      const response = await axios.get('/summary/dashboard', {
        params: {
          start_date: moment(range_date[0]).format('YYYY-MM-DD'),
          end_date: moment(range_date[1]).format('YYYY-MM-DD'),
        }
      });
      setData(response.data);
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
    init();
  }, [range_date]);

  return (
    <TemplateAuth
      admin={props.admin}>
      <Flex
        direction={'column'}
        gap={'20px'}
        m={'20px 0'}
      >
        {/* <PageStep /> */}
        <Flex justifyContent={'space-between'}>
          <Text
            fontSize={'1.9em'}
            fontWeight={900}>
            Dashboard
          </Text>
          <XInputRangeDate
            dates={range_date}
            key='date-range'
            type='range-date'
            onDateChange={(date) => {
              setRangeDate(date);
            }}
            style={{
              backgroundColor: 'white',
              borderRadius: '16px',
            }}
          />
        </Flex>
        {!data.is_limit && (
          <WarningAccordion 
            title='Transaction Volume Reached for BRICK PROD +2%'
          >
            <Text color={'#EB3454'} fontSize={'16px'} fontWeight={'400'}>
            The transaction limit for today has been reached for Payment Gateway BRICK PROD 2 +2%. No further transactions can be processed or created on the Payment Gateway until the limit is reset at the end of tomorrow. Please check back tomorrow.
            </Text>
          </WarningAccordion>)}
        <TotalRecordCard summaryData={data} startDate={range_date[0]} endDate={range_date[1]} />
        <TransactionCard data={data} dateRange={{ startDate: moment(range_date[0]).format('DD MMM YYYY'), endDate: moment(range_date[1]).format('DD MMM YYYY') }} />
        <PaymentStatCard data={data} />
      </Flex>
    </TemplateAuth>
  );
}
