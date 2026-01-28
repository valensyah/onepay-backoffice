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
import WarningAccordion from '@/components/main/warning-accordion';
export const getServerSideProps = generateGetServerSideProps('dashboard');
import { XInputRangeDate } from '@/components/form/input/XInputRangeDate';
import { defaultErrorToastProps } from '@/util';
import ProfitCompanyCard from '@/components/main/profit-company';
import MIDMonitoringCard from '@/components/main/mid-monitoring-card';

export default function (props: WithAdminPageProps) {
  const [loading, setLoading] = useState<boolean>(false);
  const [data, setData] = useState<DashboardData.SummaryDashboard>({
    total_merchant_balance: 0,
    transaction_by_payment_type: [],
    latest_verified_merchant: [],
    count_verified_merchant: 0,
    total_transfer: { sum: null },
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
  const [dailyTrxResults, setDailyTrxResults] = useState<DashboardData.DailyTrx[]>([]);
  const [pg_daily_limit_stats, setPgDailyLimitStats] = useState<DashboardData.PgDailyLimit[]>([]);
  const [range_date, setRangeDate] = useState<Date[]>([
    moment().startOf('month').toDate(),
    moment().endOf('month').toDate(),
  ]);
  const toast = useToast();

  // State untuk profit data dan loading
  const [profitCompanyData, setProfitCompanyData] = useState(null);
  const [dailyTrxLoading, setDailyTrxLoading] = useState<boolean>(false);

  const [loadingSummaryDashboard, setLoadingSummaryDashboard] = useState<boolean>(false);
  const [loadingCountTransfer, setLoadingCountTransfer] = useState<boolean>(false);
  const [loadingReportVolume, setLoadingReportVolume] = useState<boolean>(false);
  const [loadingCountTransaction, setLoadingCountTransaction] = useState<boolean>(false);


  const [pgLimitLoading, setPgLimitLoading] = useState<boolean>(false);
  const [thresholdLoading, setThresholdLoading] = useState<boolean>(false);
  const [profitLoading, setProfitLoading] = useState<boolean>(false);

  // State untuk MID Monitoring data dan loading
  const [midMonitoringData, setMidMonitoringData] = useState<any>({ data: [], count: 0 });
  const [midMonitoringLoading, setMidMonitoringLoading] = useState<boolean>(false);

  // limit and offset for mid monitoring
  const [midMonitoringLimit, setMidMonitoringLimit] = useState<number>(10);
  const [midMonitoringOffset, setMidMonitoringOffset] = useState<number>(0);
  const [midMonitoringPage, setMidMonitoringPage] = useState<number>(0);
  const total_page = useMemo(
    () => (midMonitoringLimit > 0 ? Math.ceil(midMonitoringData.count / midMonitoringLimit) : 0),
    [midMonitoringData.count, midMonitoringLimit]
  );
  // need to pass the other attribute to component
  // the only attribute use for this component was pg_daily_limit_stats_
  const [pgThreshold, setPgThreshold] = useState<DashboardData.SummaryDashboard>({
    total_merchant_balance: 0,
    transaction_by_payment_type: [],
    latest_verified_merchant: [],
    count_verified_merchant: 0,
    total_transfer: { sum: null },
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

  async function summaryDashboard() {
    setLoadingSummaryDashboard(true);
    try {
      const dashboardRes = await axios.get('/summary/dashboard', {
        params: {
          start_date: moment(range_date[0]).format('YYYY-MM-DD'),
          end_date: moment(range_date[1]).format('YYYY-MM-DD'),
        },
      })
      setData({
        ...data,
        ...dashboardRes!.data,
        pg_daily_limit_stats: []
      });
    } catch (err: any) {
      toast({
        ...defaultErrorToastProps,
        description: err.response?.data?.toString() || 'Failed to fetch daily transaction data',
      });
    } finally {
      setLoadingSummaryDashboard(false);
    }
  }

  async function countTransfer() {
    setLoadingCountTransfer(true);
    try {
      const countTrfRes = await axios.get('/summary/daily-count-trf', {
        params: {
          start_date: moment(range_date[0]).format('YYYY-MM-DD'),
          end_date: moment(range_date[1]).format('YYYY-MM-DD'),
        },
      })
       setData({
        ...data,
        ...countTrfRes!.data,
        pg_daily_limit_stats: []
      });
    } catch (err: any) {
      toast({
        ...defaultErrorToastProps,
        description: err.response?.data?.toString() || 'Failed to fetch daily transaction data',
      });
    } finally {
      setLoadingCountTransfer(false);
    }
  }

  async function reportVolume() {
    setLoadingReportVolume(true);
    try {
      const reportVolumeRes = await axios.get('/summary/report-volume', {
        params: {
          start_date: moment(range_date[0]).format('YYYY-MM-DD'),
          end_date: moment(range_date[1]).format('YYYY-MM-DD'),
        },
      })

      setData({
        ...data,
        ...reportVolumeRes!.data,
        pg_daily_limit_stats: []
      });
    } catch (err: any) {
      toast({
        ...defaultErrorToastProps,
        description: err.response?.data?.toString() || 'Failed to fetch daily transaction data',
      });
    } finally {
      setLoadingReportVolume(false);
    }
  }

  async function countTransaction() {
    setLoadingCountTransaction(true);
    try {
      const countTrxRes = await axios.get('/summary/daily-count-trx', {
        params: {
          start_date: moment(range_date[0]).format('YYYY-MM-DD'),
          end_date: moment(range_date[1]).format('YYYY-MM-DD'),
        },
      })

      setData({
        ...data,
        ...countTrxRes!.data,
        pg_daily_limit_stats: []
      });
    } catch (err: any) {
      toast({
        ...defaultErrorToastProps,
        description: err.response?.data?.toString() || 'Failed to fetch daily transaction data',
      });
    } finally {
      setLoadingCountTransaction(false);
    }
  }

  async function init() {
    setLoading(true);
    try {
      await summaryDashboard();
      await countTransfer();
      await countTransaction();
      await reportVolume();
    } catch (err: any) {
      toast({
        ...defaultErrorToastProps,
        description: err.response?.data?.toString() || 'Failed to fetch dashboard data',
      });
    } finally {
      setLoading(false);
    }
  }

  async function dailyTrxHandler() {
    setDailyTrxLoading(true);
    try {
      const response = await axios.get('/summary/daily-trx', {
        params: {
          start_date: moment(range_date[0]).format('YYYY-MM-DD'),
          end_date: moment(range_date[1]).format('YYYY-MM-DD'),
        },
      });
      setDailyTrxResults(response.data.dailyTrxResults);
    } catch (err: any) {
      toast({
        ...defaultErrorToastProps,
        description: err.response?.data?.toString() || 'Failed to fetch daily transaction data',
      });
    } finally {
      setDailyTrxLoading(false);
    }
  }

  async function pg_daily_limit() {
    setPgLimitLoading(true);
    try {
      const response = await axios.get('/summary/pg-daily-limit', {
        params: {
          pg_daily_limit_date: moment(selectedPgTresholdDate).format('YYYY-MM-DD'),
        },
      });
      setPgDailyLimitStats(response.data.pg_daily_limit_stats);
    } catch (err: any) {
      toast({
        ...defaultErrorToastProps,
        description: err.response?.data?.toString() || 'Failed to fetch PG daily limit data',
      });
    } finally {
      setPgLimitLoading(false);
    }
  }

  const thresholdHandler = async () => {
    setThresholdLoading(true);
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
        description: err.response?.data?.toString() || 'Failed to fetch threshold data',
      });
    } finally {
      setThresholdLoading(false);
    }
  };

  const profitCompanyHandler = async () => {
    setProfitLoading(true);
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
        description: err.response?.data?.toString() || 'Failed to fetch profit company data',
      });
    } finally {
      setProfitLoading(false);
    }
  };

  const getMidMonitoring = async (limit = midMonitoringLimit, offset = midMonitoringOffset) => {
    setMidMonitoringLoading(true);
    try {
      const response = await axios.get('/summary/daily-monitoring-mid', {
        params: {
          limit,
          offset,
        },
      });
      setMidMonitoringData({
        data: response.data.data || [],
        count: response.data.count || 0,
      });
    } catch (err: any) {
      toast({
        ...defaultErrorToastProps,
        description: err.response?.data?.toString() || 'Failed to fetch MID monitoring data',
      });
      setMidMonitoringData({ data: [], count: 0 });
    } finally {
      setMidMonitoringLoading(false);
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
      dailyTrxHandler();
      pg_daily_limit();
    }
  }, [range_date]);

  useEffect(() => {
    profitCompanyHandler();
  }, []);

  useEffect(() => {
    getMidMonitoring(midMonitoringLimit, midMonitoringOffset);
  }, [midMonitoringLimit, midMonitoringOffset]);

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

        {/* Remove the !loading check to always render components with loading state */}
        <>
          {/*{pgThreshold.pg_daily_limit_stats.map(*/}
          {/*  (pg_daily, index) =>*/}
          {/*    pg_daily?.is_limit && (*/}
          {/*      <WarningAccordion*/}
          {/*        key={index}*/}
          {/*        title={`Transaction Volume Reached for ${pg_daily?.pg_name}`}*/}
          {/*      >*/}
          {/*        <Text color={'#EB3454'} fontSize={'16px'} fontWeight={'400'}>*/}
          {/*          The transaction limit for today has been reached for Payment Gateway{' '}*/}
          {/*          {pg_daily?.pg_name}. No further transactions can be processed or created on the*/}
          {/*          Payment Gateway until the limit is reset at the end of tomorrow. Please check*/}
          {/*          back tomorrow.*/}
          {/*        </Text>*/}
          {/*      </WarningAccordion>*/}
          {/*    )*/}
          {/*)}*/}
          <TotalRecordCard 
            summaryData={data} 
            filterDate={range_date} 
            loadingSummaryDashboard={loadingSummaryDashboard}
            loadingReportVolume={loadingReportVolume}
          />
          <TransactionCard
            data={data}
            filterDate={{
              startDate: moment(range_date[0]).format('DD MMM YYYY'),
              endDate: moment(range_date[1]).format('DD MMM YYYY'),
            }}
            loadingCountTransaction={loadingCountTransaction}
            loadingCountTransfer={loadingCountTransfer}
          />

          {(props.admin.role.name.toLowerCase() === 'investor' ||
            props.admin.role.name.toLowerCase() === 'management' ||
            props.admin.role.name.toLowerCase() === 'super admin') && (
              <>
                <ProfitCompanyCard
                  data={profitCompanyData}
                  role={props.admin.role.name.toLowerCase()}
                  loading={profitLoading}
                />
              </>
            )}

          <TotalVolumeTransactionChart
            data={dailyTrxResults}
            filterDate={{
              startDate: moment(range_date[0]).format('DD MMM YYYY'),
              endDate: moment(range_date[1]).format('DD MMM YYYY'),
            }}
            loading={dailyTrxLoading}
          />

          {/*/!* Monitoring Payment Thresholds and Top Payment Type *!/*/}
          {/*<PaymentStatCard*/}
          {/*  data={{ ...pgThreshold, pg_daily_limit_stats }}*/}
          {/*  selectedPgTresholdDate={selectedPgTresholdDate}*/}
          {/*  selectedPgTreshold={initialPgTreshold}*/}
          {/*  onSelectedPgTresholdChange={(value) => setSelectedPgTreshold(value)}*/}
          {/*  onSelectedPgTresholdDateChange={(value) => setSelectedPgTresholdDate(value)}*/}
          {/*  loading={thresholdLoading || pgLimitLoading}*/}
          {/*/>*/}

          <MIDMonitoringCard
            data={midMonitoringData.data}
            count={midMonitoringData.count}
            role={props.admin.role.name.toLowerCase()}
            loading={midMonitoringLoading}
            page={midMonitoringPage}
            numberOfPages={total_page}
            limit={midMonitoringLimit}
            onPageChange={(newPage) => {
              setMidMonitoringPage(newPage);
              setMidMonitoringOffset(newPage * midMonitoringLimit);
            }}
            onLimitChange={(newLimit) => {
              setMidMonitoringLimit(newLimit);
              setMidMonitoringOffset(0);
              setMidMonitoringPage(0);
            }}
          />
        </>
      </Flex>
    </TemplateAuth>
  );
}
