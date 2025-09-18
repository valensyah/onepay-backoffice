import { TemplateAuth } from '@/template-auth';
import { Flex, Text, useToast } from '@chakra-ui/react';
import { useEffect, useState, useMemo } from 'react';
import { generateGetServerSideProps, WithAdminPageProps } from '../../../cookies.util';
import axios from 'axios';
import moment from 'moment';
import { DashboardData } from '@/components/main/interface';
import TotalRecordCard from '@/components/main/total-report-card';
import TransactionCard from '@/components/main/total-transaction-card';
import TotalVolumeTransactionChart from '@/components/main/total-volume-transaction-chart';
import PaymentStatCard from '@/components/main/payment-stat-card';
import SharingProfitCard from '@/components/main/sharing-profit-card';
import WarningAccordion from '@/components/main/warning-accordion';
export const getServerSideProps = generateGetServerSideProps('dashboard');
import { XInputRangeDate } from '@/components/form/input/XInputRangeDate';
import { defaultErrorToastProps } from '@/util';
import ProfitCompanyCard from '@/components/main/profit-company';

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
    count_transaction: {
      count_failed_transaction: 0,
      count_paid_transaction: 0,
      count_settled_transaction: 0,
      count_unpaid_transaction: 0,
    },
    count_transfer: {
      count_send_money_success: 0,
      count_send_money_on_process: 0,
      count_send_money_failed: 0,
    },
    is_limit: false,
    max_daily_amount: 0,
    pg_daily_limit_stats: [],
  });
  const [range_date, setRangeDate] = useState<Date[]>([
    moment().startOf('month').toDate(),
    moment().endOf('month').toDate(),
  ]);
  const toast = useToast();

  // State untuk profit data dan loading
  const [profitData, setProfitData] = useState(null);
  const [profitCompanyData, setProfitCompanyData] = useState(null);
  const [profitLoading, setProfitLoading] = useState(false);

  // // Fetch profit data saat filterDate berubah
  // useEffect(() => {
  //   if (range_date[0] && range_date[1]) {
  //     const startDate = moment(range_date[0]).format('YYYY-MM-DD');
  //     const endDate = moment(range_date[1]).format('YYYY-MM-DD');
  //     setProfitLoading(true);
  //     if (!startDate || !endDate) {
  //       setProfitLoading(false);
  //       return;
  //     }
  //     axios
  //       .get('/profit-total', {
  //         params: { start_date: startDate, end_date: endDate },
  //       })
  //       .then((res) => setProfitData(res.data))
  //       .catch((err) => {
  //         toast({
  //           ...defaultErrorToastProps,
  //           description: err.response?.data?.toString() || 'Failed to fetch profit data',
  //         });
  //       })
  //       .finally(() => setProfitLoading(false));
  //   }
  // }, [range_date, toast]);

  // need to pass the other attribute to component
  // the only attribute use for this component was pg_daily_limit_stats_
  const [pgThreshold, setPgThreshold] = useState<DashboardData.SummaryDashboard>({
    total_merchant_balance: 0,
    transaction_by_payment_type: [],
    daily_transaction: [],
    latest_verified_merchant: [],
    count_verified_merchant: 0,
    total_transfer: { sum: null },
    dailyTrxResults: [],
    report_volume: { total_paid_amount: 0, total_settled_amount: 0, send_money_success_amount: 0 },
    count_transaction: {
      count_failed_transaction: 0,
      count_paid_transaction: 0,
      count_settled_transaction: 0,
      count_unpaid_transaction: 0,
    },
    count_transfer: {
      count_send_money_success: 0,
      count_send_money_on_process: 0,
      count_send_money_failed: 0,
    },
    is_limit: false,
    max_daily_amount: 0,
    pg_daily_limit_stats: [],
  });
  const [selectedPgTreshold, setSelectedPgTreshold] = useState<DashboardData.PgDailyLimit>();
  const [selectedPgTresholdDate, setSelectedPgTresholdDate] = useState<Date>(new Date());

  async function init() {
    setLoading(true);
    try {
      const response = await axios.get('/summary/dashboard', {
        params: {
          start_date: moment(range_date[0]).format('YYYY-MM-DD'),
          end_date: moment(range_date[1]).format('YYYY-MM-DD'),
          pg_daily_limit_date: moment(selectedPgTresholdDate).format('YYYY-MM-DD'),
        },
      });
      setData(response.data);
    } catch (err: any) {
      alert(err.response.data.toString());
    } finally {
      setLoading(false);
    }
  }

  const thresholdHandler = async () => {
    try {
      const response = await axios.get('/summary/threshold', {
        params: {
          pg_daily_limit_date: moment(selectedPgTresholdDate).format('YYYY-MM-DD'),
        },
      });

      // Reset selected PG threshold when data updates
      if (selectedPgTreshold) {
        const updatedPgThreshold = response.data.pg_daily_limit_stats.find(
          (pg: any) => pg.pg_id === selectedPgTreshold.pg_id
        );
        if (updatedPgThreshold) {
          setSelectedPgTreshold(updatedPgThreshold);
        }
      }
      setPgThreshold(response.data);
    } catch (err: any) {
      toast({
        ...defaultErrorToastProps,
        description: err.response.data.toString(),
      });
    }
  };

  const profitCompanyHandler = async () => {
    try {
      const response = await axios.get('/profit-total-company', {
        params: {
          role: props.admin.role.name.toLowerCase(),
        },
      });
      setProfitCompanyData(response.data);
    } catch (err: any) {
      toast({
        ...defaultErrorToastProps,
        description: err.response.data.toString(),
      });
    }
  };

  // Update initialPgTreshold calculation
  const initialPgTreshold = useMemo(() => {
    return (
      selectedPgTreshold ||
      pgThreshold.pg_daily_limit_stats.find((pg) => pg.is_limit) ||
      pgThreshold.pg_daily_limit_stats[0]
    );
  }, [selectedPgTreshold, pgThreshold.pg_daily_limit_stats]);

  useEffect(() => {
    if (range_date[0] && range_date[1]) {
      init();
    }
  }, [range_date]);

  useEffect(() => {
    profitCompanyHandler();
  }, []);

  useEffect(() => {
    thresholdHandler();
  }, [selectedPgTresholdDate]);

  console.log('thresholdHandler : ', pgThreshold, '=====', data);

  return (
    <TemplateAuth admin={props.admin}>
      <Flex direction={'column'} gap={'20px'} m={'20px 0'}>
        {/* <PageStep /> */}
        <Flex justifyContent={'space-between'}>
          <Text fontSize={'1.9em'} fontWeight={900}>
            Dashboard
          </Text>
          <XInputRangeDate
            dates={range_date}
            key="date-range"
            type="range-date"
            onDateChange={(dates) => {
              setRangeDate(dates);
            }}
            style={{
              backgroundColor: 'white',
              borderRadius: '16px',
              padding: '0 10px', // padding: '0 10px'
              width: '220px',
            }}
          />
        </Flex>

        {!loading && (
          <>
            {pgThreshold.pg_daily_limit_stats.map(
              (pg_daily, index) =>
                pg_daily?.is_limit && (
                  <WarningAccordion
                    key={index}
                    title={`Transaction Volume Reached for ${pg_daily?.pg_name}`}
                  >
                    <Text color={'#EB3454'} fontSize={'16px'} fontWeight={'400'}>
                      The transaction limit for today has been reached for Payment Gateway{' '}
                      {pg_daily?.pg_name}. No further transactions can be processed or created on
                      the Payment Gateway until the limit is reset at the end of tomorrow. Please
                      check back tomorrow.
                    </Text>
                  </WarningAccordion>
                )
            )}
            <TotalRecordCard summaryData={data} filterDate={range_date} />
            {/* <TotalCashflowCard data={data} filterDate={{ startDate: moment(range_date[0]).format('DD MMM YYYY'), endDate: moment(range_date[1]).format('DD MMM YYYY') }} /> */}
            <TransactionCard
              data={data}
              filterDate={{
                startDate: moment(range_date[0]).format('DD MMM YYYY'),
                endDate: moment(range_date[1]).format('DD MMM YYYY'),
              }}
            />

            {(props.admin.role.name.toLowerCase() === 'investor' ||
              props.admin.role.name.toLowerCase() === 'management' ||
              props.admin.role.name.toLowerCase() === 'super admin') && (
              <>
                {/* <SharingProfitCard
                  filterDate={{
                    startDate: moment(range_date[0]).format('YYYY-MM-DD'),
                    endDate: moment(range_date[1]).format('YYYY-MM-DD'),
                  }}
                  profitData={profitData}
                  loading={profitLoading}
                /> */}
                <ProfitCompanyCard
                  data={profitCompanyData}
                  role={props.admin.role.name.toLowerCase()}
                />
              </>
            )}

            <TotalVolumeTransactionChart
              data={data}
              filterDate={{
                startDate: moment(range_date[0]).format('DD MMM YYYY'),
                endDate: moment(range_date[1]).format('DD MMM YYYY'),
              }}
            />

            {/* Monitoring Payment Thresholds and Top Payment Type */}
            <PaymentStatCard
              data={{ ...pgThreshold, ...data }}
              selectedPgTresholdDate={selectedPgTresholdDate}
              selectedPgTreshold={initialPgTreshold}
              onSelectedPgTresholdChange={(value) => setSelectedPgTreshold(value)}
              onSelectedPgTresholdDateChange={(value) => setSelectedPgTresholdDate(value)}
            />
          </>
        )}
      </Flex>
    </TemplateAuth>
  );
}
