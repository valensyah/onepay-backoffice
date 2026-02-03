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
export const getServerSideProps = generateGetServerSideProps('dashboard');
import { XInputRangeDate } from '@/components/form/input/XInputRangeDate';
import { defaultErrorToastProps } from '@/util';
import ProfitCompanyCard from '@/components/main/profit-company';
import MIDMonitoringCard from '@/components/main/mid-monitoring-card';
import { start } from 'repl';


export default function (props: WithAdminPageProps) {
  const [loading, setLoading] = useState<boolean>(false);
  const [summaryDashboardData, setSummaryDashboardData] = useState<DashboardData.SummaryDashboardData>({
    total_merchant_balance: 0,
    count_verified_merchant: 0,
  });

  const [countTransferData, setCountTransferData] = useState<DashboardData.CountTransferData>({
    count_transfer: {
      count_send_money_success: 0,
      count_send_money_on_process: 0,
      count_send_money_failed: 0,
    },
  });

  const [reportVolumeData, setReportVolumeData] = useState<DashboardData.ReportVolumeData>({
    report_volume: { total_paid_amount: 0, total_settled_amount: 0, send_money_success_amount: 0 },
  });

  const [countTransactionData, setCountTransactionData] = useState<DashboardData.CountTransactionData>({
    count_transaction: {
      count_failed_transaction: 0,
      count_paid_transaction: 0,
      count_settled_transaction: 0,
      count_unpaid_transaction: 0,
    },
  });

  const [dailyTrxResults, setDailyTrxResults] = useState<DashboardData.DailyTrx[]>([]);
  const [pg_daily_limit_stats, setPgDailyLimitStats] = useState<DashboardData.PgDailyLimit[]>([]);
  const [range_date, setRangeDate] = useState<Date[]>([
    moment().startOf('month').toDate(),
    moment().endOf('month').toDate(),
  ]);
  const toast = useToast();

  // State untuk profit data dan loading
  const [profitCompanyFirstData, setProfitCompanyFirstData] = useState(null);
  const [profitCompanySecondData, setProfitCompanySecondData] = useState(null);
  const [profitCompanyThirdData, setProfitCompanyThirdData] = useState(null);
  const [profitCompanyFourthData, setProfitCompanyFourthData] = useState(null);

  const [dailyTrxLoading, setDailyTrxLoading] = useState<boolean>(false);
  const [isFirstOpen, setIsFirstOpen] = useState<boolean>(true);

  const [loadingSummaryDashboard, setLoadingSummaryDashboard] = useState<boolean>(true);
  const [loadingCountTransfer, setLoadingCountTransfer] = useState<boolean>(true);
  const [loadingReportVolume, setLoadingReportVolume] = useState<boolean>(true);
  const [loadingCountTransaction, setLoadingCountTransaction] = useState<boolean>(true);

  const [profitFirstLoading, setProfitFirstLoading] = useState<boolean>(true);
  const [profitSecondLoading, setProfitSecondLoading] = useState<boolean>(true);
  const [profitThirdLoading, setProfitThirdLoading] = useState<boolean>(true);
  const [profitFourthLoading, setProfitFourthLoading] = useState<boolean>(true);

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
  const [selectedPgTreshold, setSelectedPgTreshold] = useState<DashboardData.PgDailyLimit>();

  async function summaryDashboard() {
    setLoadingSummaryDashboard(true);
    try {
      const dashboardRes = await axios.get('/summary/dashboard', {
        params: {
          start_date: moment(range_date[0]).format('YYYY-MM-DD'),
          end_date: moment(range_date[1]).format('YYYY-MM-DD'),
        },
      })
      setSummaryDashboardData(dashboardRes!.data);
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
      setCountTransferData(countTrfRes!.data);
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

      setReportVolumeData(reportVolumeRes!.data);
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

      setCountTransactionData(countTrxRes!.data);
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
      await dailyTrxHandler();
      await summaryDashboard();
      await countTransfer();
      await countTransaction();
      await reportVolume();

      if (isFirstOpen) {
        await profitCompanyHandler();
        setIsFirstOpen(false);
      }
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

  const profitCompanyHandler = async () => {
    setProfitFirstLoading(true);
    setProfitSecondLoading(true);
    setProfitThirdLoading(true);
    setProfitFourthLoading(true);

    try {
      for (let i = 0; i <= 3; i++) {
        const startDate = moment().subtract(i, 'months').startOf('month').format('YYYY-MM-DD');
        const endDate = moment().subtract(i, 'months').endOf('month').format('YYYY-MM-DD');

        const response = await axios.get('/profit-total-company', {
          params: {
            role: props.admin.role.name.toLowerCase(),
            start_date: startDate,
            end_date: endDate,
          },
        });

        if (i === 3) {
          setProfitCompanyFourthData(response.data);
          setProfitFourthLoading(false);
        } else if (i === 2) {
          setProfitCompanyThirdData(response.data);
          setProfitThirdLoading(false);
        } else if (i === 1) {
          setProfitCompanySecondData(response.data);
          setProfitSecondLoading(false);
        } else if (i === 0) {
          setProfitCompanyFirstData(response.data);
          setProfitFirstLoading(false);
        }
      }

    } catch (err: any) {
      toast({
        ...defaultErrorToastProps,
        description: err.response?.data?.toString() || 'Failed to fetch profit company data',
      });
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

  useEffect(() => {
    if (range_date[0] && range_date[1]) {
      setLoadingSummaryDashboard(true);
      setLoadingCountTransfer(true);
      setLoadingReportVolume(true);
      setLoadingCountTransaction(true);
      init();
    }
  }, [range_date]
  );

  useEffect(() => {
    getMidMonitoring(midMonitoringLimit, midMonitoringOffset);
  }, [midMonitoringLimit, midMonitoringOffset]);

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
            filterDate={range_date}
            loadingSummaryDashboard={loadingSummaryDashboard}
            loadingReportVolume={loadingReportVolume}
            summaryDashboardData={summaryDashboardData}
            reportVolumeData={reportVolumeData}
          />
          <TransactionCard
            filterDate={{
              startDate: moment(range_date[0]).format('DD MMM YYYY'),
              endDate: moment(range_date[1]).format('DD MMM YYYY'),
            }}
            loadingCountTransaction={loadingCountTransaction}
            loadingCountTransfer={loadingCountTransfer}
            countTransactionData={countTransactionData}
            countTransferData={countTransferData}
          />

          {(props.admin.role.name.toLowerCase() === 'investor' ||
            props.admin.role.name.toLowerCase() === 'management' ||
            props.admin.role.name.toLowerCase() === 'super admin') && (
              <>
                <ProfitCompanyCard
                profitFirstData={profitCompanyFirstData}
                profitSecondData={profitCompanySecondData}
                profitThirdData={profitCompanyThirdData}
                profitFourthData={profitCompanyFourthData}
                profitFirstLoading={profitFirstLoading}
                profitSecondLoading={profitSecondLoading}
                profitThirdLoading={profitThirdLoading}
                profitFourthLoading={profitFourthLoading}
                role={props.admin.role.name.toLowerCase()}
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
