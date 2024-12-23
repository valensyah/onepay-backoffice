import { Badge, Box, Flex, Grid, Image, Text } from '@chakra-ui/react'
import React from 'react'
import { DashboardData } from './interface'
import { currencyFormatter } from '../input-number'
import moment from 'moment';

interface TotalRecordCardProps {
  summaryData: DashboardData.SummaryDashboard,
  startDate: Date,
  endDate: Date,
}

const TransactionCard = ({
  title,
  amount,
  bgColor
}: {
  title: string;
  amount: string | null;
  bgColor: string;
}) => (
  <Box
    bg={bgColor}
    p={6}
    borderRadius="xl"
    position="relative"
    overflow="hidden"
  >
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

    <Text color="white" fontSize="lg" mb={2}>
      {title}
    </Text>
    <Text color="white" fontSize="2xl" fontWeight="bold">
      {amount || 0}
    </Text>
  </Box>
);

const formatAmount = (value: string | null) => {
  if (!value) return "IDR 0";
  
  // Konversi string ke number dan hapus digit nol yang tidak perlu
  const numAmount = parseFloat(value);
  
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(numAmount);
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
      <Flex
        direction={'row'}
        gap={'10px'}
        borderBottom={'1px solid #E5E5E5'}
        pb={'20px'}
      >
        <Flex
          direction={'column'}
          flex={1}
        >
          <Flex align={'center'} gap={'10px'}>
            <Image src='/icons/icon-wallet-blue.svg' p={'6px'} borderRadius={'4px'} boxSize={'32px'} backgroundColor={'#7E85'} opacity={'0.5'} />
            <Text color="#252525" fontSize="15px" fontWeight="400">Total Volume Available Balance All Merchant</Text>
          </Flex>
          <Text color="#555770" fontSize="32px" fontWeight="800">
            {currencyFormatter.format(props.summaryData.total_merchant_balance ?? 0)}
          </Text>
        </Flex>
        <Flex
          direction={'column'}
          flex={1}
        >
          <Flex align={'center'} gap={'10px'}>
            <Image src='/icons/icon-shop.svg' p={'6px'} borderRadius={'4px'} boxSize={'32px'} backgroundColor={'#7E88'} opacity={'0.5'} />
            <Text color="#252525" fontSize="15px" fontWeight="400">Total Active Merchant</Text>
          </Flex>
          <Text color="#555770" fontSize="32px" fontWeight="800">
            {props.summaryData.count_verified_merchant}
          </Text>
        </Flex>
      </Flex>

      <Box mb={6}>
        <Flex direction="row" alignItems={'center'} gap={'6px'} mb={'8px'}>
          <Text fontSize={'16px'} fontWeight="700" color="#555770">
            Total Report Volume
          </Text>
          <Text fontSize={'11px'} fontWeight={'300'} color="gray.500">
            {moment(props.startDate).format('DD MMM YYYY') ?? "-"} till {moment(props.endDate).format('DD MMM YYYY') ?? "-"}
          </Text>
        </Flex>

        <Grid templateColumns="repeat(3, 1fr)" gap={6}>
          <TransactionCard
            title="Paid Transaction"
            amount={formatAmount(props.summaryData.report_volume.total_paid_amount?.toString() ?? null)}
            bgColor="#DC3545"
          />
          <TransactionCard
            title="Settled Transaction"
            amount={formatAmount(props.summaryData.report_volume.total_settled_amount?.toString() ?? null)}
            bgColor="#FF7F50"
          />
          <TransactionCard
            title="Success Transfer"
            amount={formatAmount(props.summaryData.report_volume.send_money_success_amount?.toString() ?? null)}
            bgColor="#00C09E"
          />
        </Grid>
      </Box>
    </Flex>
  )
}
