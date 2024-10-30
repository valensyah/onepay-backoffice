import { LatestVerifiedMerchantItem } from '@/components/components-dashboard/LatestVerifiedMerchantItem';
import { DashboardCard } from '@/components/dashboard-card/DashboardCard';
import { PageStep } from '@/components/page-step/PageStep';
import { ShadowContainer } from '@/components/shadow-container/ShadowContainer';
import { TemplateAuth } from '@/template-auth';
import { Flex, Link, Text } from '@chakra-ui/react';
import { useEffect, useState } from 'react';
import { generateGetServerSideProps, WithAdminPageProps } from '../../../cookies.util';
import { Chart } from "react-google-charts";
import { AvailablePaymentMethod } from 'data-design/src/entity/AvailablePaymentMethod.entity';
import axios from 'axios';
import { numberFormatter } from '@/components/input-number';
import { currencyFormatter } from 'data-design/src/util';
import moment from 'moment';
import { Merchant } from 'data-design/src/entity/Merchant.entity';
export const getServerSideProps = generateGetServerSideProps('Dashboard');

export namespace DashboardData {
  export interface VolumeTrxByGroup {
    type_id: number
    total: number
  }

  export interface VolumeTrxWithPM {
    payment_method?: AvailablePaymentMethod
    total: number
  }

  export interface DailyTrx {
    date: Date
    value: number
  }

  export interface SummaryDashboard {
    // total_transaction: number
    // volume_transaction: number
    // total_merchant: number
    total_merchant_balance: number
    transaction_by_payment_type: VolumeTrxWithPM[]
    daily_transaction: DailyTrx[]
    latest_verified_merchant: Merchant[]
  }
  export interface detailSummary {
    count: number;
    vol: number;
    vol_final: number;
  }
  export interface SummaryTransaction {
    volume_paid: detailSummary;
    volume_unpaid: detailSummary;
    volume_settled: detailSummary;
    volume_expired?: detailSummary;
  }
}

export default function (props: WithAdminPageProps) {
  const [loading, setLoading] = useState<boolean>(false);
  const [data, setData] = useState<DashboardData.SummaryDashboard>({
    // total_transaction: 0,
    // volume_transaction: 0,
    // total_merchant: 0,
    total_merchant_balance: 0,
    transaction_by_payment_type: [],
    daily_transaction: [],
    latest_verified_merchant: []
  });
  const DEFAULT_DETAIL_SUMMARY: DashboardData.detailSummary = {
    count: 0,
    vol: 0,
    vol_final: 0,
  };
  const DEFAULT_SUMMARY_TRANSACTION: DashboardData.SummaryTransaction = {
    volume_paid: { ...DEFAULT_DETAIL_SUMMARY },
    volume_unpaid: { ...DEFAULT_DETAIL_SUMMARY },
    volume_settled: { ...DEFAULT_DETAIL_SUMMARY },
    volume_expired: { ...DEFAULT_DETAIL_SUMMARY },
  };
  const [summary, setSummary] = useState<DashboardData.SummaryTransaction>(DEFAULT_SUMMARY_TRANSACTION);
  const total_volume_this_month = data.daily_transaction.reduce((acc: number, item: DashboardData.DailyTrx) => acc + +item.value, 0);

  async function init() {
    setLoading(true);
    try {
      setData((await axios.get('/summary/dashboard')).data);
      setSummary((await axios.get('/summary/transaction')).data);
    } catch (err: any) {
      alert(err.response.data.toString());
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    init();
  }, []);

  return (
    <TemplateAuth
      admin={props.admin}>
      <Flex
        direction={'column'}
        gap={'20px'}>
        {/* <PageStep /> */}
        <Text
          fontSize={'1.9em'}
          fontWeight={900}>
          Dashboard
        </Text>
        <Flex gap={'18px'}>
          <DashboardCard
            title={'Total Volume Available Balance'}
            description={numberFormatter.format(data.total_merchant_balance)}
            bgGradient={'linear-gradient(93.03deg, #15C593 15.16%, #15C593 99.91%)'}
            icon={'/icons/icon-dashboard-merchant.svg'} />
          <DashboardCard
            bgGradient={'linear-gradient(93.03deg, #AA0000 15.16%, #E70000 99.91%)'}
            icon={'/icons/icon-dashboard-heart.svg'}
            title={'Total Volume Paid Transaction on This Month'}
            description={numberFormatter.format(Math.floor(summary.volume_paid.vol_final))} />
          <DashboardCard
            title={'Total Volume Settled Transaction on This Month'}
            description={currencyFormatter.format(Math.floor(summary.volume_settled.vol_final))}
            bgGradient={'linear-gradient(93.03deg, #FF7D4C 15.16%, #FF9C77 99.91%)'}
            icon={'/icons/icon-dashboard-volume.svg'} />
        </Flex>
        <ShadowContainer>
          <Flex
            direction={'column'}
            w={'100%'}
            overflow={'hidden'}>
            <Flex
              justify={'space-between'}
              w={'100%'}>
              <Text
                fontSize={'.8em'}
                fontWeight={700}
                color={'#555770'}>
                Total Volume Settled Transaction on This Month
              </Text>
              <Link href="/main/transaction?normal=1">
                <Text
                  fontSize={'.8em'}
                  fontWeight={700}
                  color={'#E70000'}>
                  View Report
                </Text>
              </Link>
            </Flex>
            <Text
              fontWeight={700}
              fontSize={'1.25em'}>
              {currencyFormatter.format(Math.floor(summary.volume_settled.vol_final))}
            </Text>
            <Flex
              w={'115%'}
              ml={'-5%'}>
              {data.daily_transaction.length === 0 ? (<p></p>) : (
                <Chart
                  chartType="LineChart"
                  width="100%"
                  height="400px"
                  data={[
                    ["Date", "Value"],
                    ...data.daily_transaction.map((item: DashboardData.DailyTrx) => [
                      moment(item.date).format('DD-MM-YYYY'),
                      +item.value
                    ])
                  ]}
                  options={{
                    curveType: "function",
                    legend: { position: "bottom" }
                  }}
                />
              )}
            </Flex>
          </Flex>
        </ShadowContainer>
        <Flex
          w={'100%'}
          gap={'16px'}>
          <Flex
            flex={1}>
            <ShadowContainer>
              <Flex
                direction={'column'}
                w={'100%'}>
                <Text
                  fontSize={'.8em'}
                  fontWeight={700}
                  color={'#555770'}>
                  Top Payment Type on This Month
                </Text>
                <Chart
                  chartType="PieChart"
                  data={[
                    ["Date", "Value"],
                    ...data.transaction_by_payment_type.map((item: DashboardData.VolumeTrxWithPM) => [
                      item.payment_method?.name,
                      +item.total
                    ])
                  ]}
                  options={{
                    tooltip: { trigger: "none" },
                  }}
                  height={"200px"}
                />
              </Flex>
            </ShadowContainer>
          </Flex>
          <Flex
            flex={1}>
            <ShadowContainer>
              <Flex
                direction={'column'}
                w={'100%'}
                gap={'16px'}>
                <Flex
                  justify={'space-between'}
                  w={'100%'}>
                  <Text
                    fontSize={'.8em'}
                    fontWeight={700}
                    color={'#555770'}>
                    Latest Verified Merchant
                  </Text>
                  <Link href="/main/merchant-production">
                    <Text
                      fontSize={'.8em'}
                      fontWeight={700}
                      color={'#E70000'}>
                      View All Merchant
                    </Text>
                  </Link>
                </Flex>
                {
                  data.latest_verified_merchant.map((merchant: Merchant) => (
                    <LatestVerifiedMerchantItem
                      data={merchant}
                      key={merchant.id} />
                  ))
                }
              </Flex>
            </ShadowContainer>
          </Flex>
        </Flex>
      </Flex>
    </TemplateAuth>
  );
}
