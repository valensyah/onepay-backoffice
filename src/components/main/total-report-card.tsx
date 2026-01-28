import { Badge, Box, Flex, Grid, Image, Text, Skeleton, SkeletonText } from '@chakra-ui/react';
import React from 'react';
import { DashboardData } from './interface';
import { formatRupiah } from '../input-number';
import moment from 'moment';

interface TotalRecordCardProps {
  filterDate: Date[];
  loadingSummaryDashboard?: boolean;
  loadingReportVolume?: boolean;
  reportVolumeData: DashboardData.ReportVolumeData;
  summaryDashboardData: DashboardData.SummaryDashboardData;
}

const TransactionCard = ({
  title,
  amount,
  bgColor,
}: {
  title: string;
  amount: string | null;
  bgColor: string;
}) => (
  <Box bg={bgColor} p={6} borderRadius="xl" position="relative" overflow="hidden">
    {/* Background Decoration */}
    <Box
      position="absolute"
      right="-20px"
      top="-20px"
      width="150px"
      height="150px"
      borderRadius="full"
      bg="white"
      opacity={0.1}
    />
    <Box
      position="absolute"
      right="20px"
      top="20px"
      width="100px"
      height="100px"
      borderRadius="full"
      bg="white"
      opacity={0.1}
    />

    <Text color="white" fontSize="lg" mb={2} textAlign={'center'}>
      {title}
    </Text>
    <Text color="white" fontSize="2xl" fontWeight="bold" textAlign="center">
      {amount || 0}
    </Text>
  </Box>
);

const formatAmount = (value: string | null) => {
  if (!value) return 'IDR 0';

  // Konversi string ke number dan hapus digit nol yang tidak perlu
  const numAmount = parseFloat(value);
  return formatRupiah(numAmount);
  // return new Intl.NumberFormat('id-ID', {
  //   style: 'currency',
  //   currency: 'IDR',
  //   minimumFractionDigits: 0,
  //   maximumFractionDigits: 0
  // }).format(numAmount);
};

export default function TotalRecordCard(props: TotalRecordCardProps) {
  return (
    <Flex
      direction={'column'}
      gap={'16px'}
      p={'24px'}
      borderRadius={'10px'}
      bg={'#FFFFFF'}
      boxShadow={'lg'}
    >
      <Flex direction={'row'} gap={'10px'} borderBottom={'1px solid #E5E5E5'} pb={'20px'}>
        <Flex direction={'column'} flex={1}>
          <Flex align={'center'} gap={'10px'}>
            <Skeleton isLoaded={!props.loadingSummaryDashboard} borderRadius={'4px'}>
              <Image src="/icons/icon-wallet-blue.svg" borderRadius={'4px'} boxSize={'32px'} />
            </Skeleton>
            <Skeleton isLoaded={!props.loadingSummaryDashboard} height={props.loadingSummaryDashboard ? '20px' : 'auto'} flex={1}>
              <Text color="#252525" fontSize="15px" fontWeight="400">
                Total Volume Available Balance All Merchant
              </Text>
            </Skeleton>
          </Flex>
          <Skeleton isLoaded={!props.loadingSummaryDashboard} height={props.loadingSummaryDashboard ? '40px' : 'auto'} mt={2}>
            <Text color="#555770" fontSize="32px" fontWeight="800">
              {formatRupiah(props.summaryDashboardData.total_merchant_balance ?? 0)}
            </Text>
          </Skeleton>
        </Flex>
        <Flex direction={'column'} flex={1}>
          <Flex align={'center'} gap={'10px'}>
            <Skeleton isLoaded={!props.loadingSummaryDashboard} borderRadius={'4px'}>
              <Image src="/icons/icon-shop.svg" borderRadius={'4px'} boxSize={'32px'} />
            </Skeleton>
            <Skeleton isLoaded={!props.loadingSummaryDashboard} height={props.loadingSummaryDashboard ? '20px' : 'auto'} flex={1}>
              <Text color="#252525" fontSize="15px" fontWeight="400">
                Total Active Merchant
              </Text>
            </Skeleton>
          </Flex>
          <Skeleton isLoaded={!props.loadingSummaryDashboard} height={props.loadingSummaryDashboard ? '40px' : 'auto'} mt={2}>
            <Text color="#555770" fontSize="32px" fontWeight="800">
              {props.summaryDashboardData.count_verified_merchant}
            </Text>
          </Skeleton>
        </Flex>
      </Flex>

      <Box mb={6}>
        <Flex direction="row" alignItems={'center'} gap={'6px'} mb={'8px'}>
          <Skeleton isLoaded={!props.loadingReportVolume} height={props.loadingReportVolume ? '20px' : 'auto'}>
            <Text fontSize={'16px'} fontWeight="700" color="#555770">
              Total Report Volume
            </Text>
          </Skeleton>
          <Skeleton
            isLoaded={!props.loadingReportVolume}
            height={props.loadingReportVolume ? '16px' : 'auto'}
            width={props.loadingReportVolume ? '150px' : 'auto'}
          >
            <Text fontSize={'11px'} fontWeight={'300'} color="gray.500">
              {moment(props.filterDate[0]).format('DD MMM YYYY') ?? '-'} -{' '}
              {moment(props.filterDate[1]).format('DD MMM YYYY') ?? '-'}
            </Text>
          </Skeleton>
        </Flex>

        <Grid templateColumns="repeat(3, 1fr)" gap={6}>
          <Skeleton
            isLoaded={!props.loadingReportVolume}
            borderRadius="xl"
            height={props.loadingReportVolume ? '120px' : 'auto'}
          >
            <TransactionCard
              title="Paid Transaction"
              amount={formatAmount(
                props.reportVolumeData.report_volume.total_paid_amount?.toString() ?? null
              )}
              bgColor="#DC3545"
            />
          </Skeleton>
          <Skeleton
            isLoaded={!props.loadingReportVolume}
            borderRadius="xl"
            height={props.loadingReportVolume ? '120px' : 'auto'}
          >
            <TransactionCard
              title="Settled Transaction"
              amount={formatAmount(
                props.reportVolumeData.report_volume.total_settled_amount?.toString() ?? null
              )}
              bgColor="#FF7F50"
            />
          </Skeleton>
          <Skeleton
            isLoaded={!props.loadingReportVolume}
            borderRadius="xl"
            height={props.loadingReportVolume ? '120px' : 'auto'}
          >
            <TransactionCard
              title="Success Transfer"
              amount={formatAmount(
                props.reportVolumeData.report_volume.send_money_success_amount?.toString() ?? null
              )}
              bgColor="#00C09E"
            />
          </Skeleton>
        </Grid>
      </Box>
    </Flex>
  );
}
