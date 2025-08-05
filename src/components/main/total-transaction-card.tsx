import React from 'react';
import {
  Box,
  Grid,
  Text,
  VStack,
  HStack,
  Flex,
} from '@chakra-ui/react';
import {
  AreaChart,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  Area,
} from 'recharts';
import { DashboardData } from './interface';
import moment from 'moment';

interface Props {
  data: DashboardData.SummaryDashboard;
  filterDate: {
    startDate: string;
    endDate: string;
  };
}

const StatItem = ({
  label,
  value,
  percentage,
  color
}: {
  label: string;
  value: number;
  percentage?: string;
  color?: string;
}) => (
  <VStack spacing={2} align="flex-start">
    <Text fontSize="sm" color="gray.500" fontWeight="500">
      {label}
    </Text>
    <VStack spacing={2} align="flex-start">
      <Text fontSize="xl" fontWeight="700" color="gray.800">
        {value?.toLocaleString() || 0}
      </Text>
      {percentage && (
        <VStack spacing={1} align="flex-start">
          <Box
            height="2px"
            width="20px"
            bg={color || "gray.300"}
            borderRadius="1px"
          />
            <Text fontSize="2xs" color={color || "gray.500"} fontWeight="600">
            {percentage}
          </Text>
        </VStack>
      )}
    </VStack>
  </VStack>
);

const StatSection = ({
  title,
  date,
  children
}: {
  title: string;
  date: string;
  children: React.ReactNode;
}) => (
  <Box bg="white" p={6} borderRadius="xl" shadow="sm" flex={1}>
    <Text fontSize="xl" fontWeight="500" color="gray.700" mb={1}>
      {title}
    </Text>
    <Text fontSize="sm" color="gray.500" mb={4}>
      {date}
    </Text>
    <VStack spacing={3} align="stretch">
      {children}
    </VStack>
  </Box>
);

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <Box
        bg="white"
        p={3}
        borderRadius="md"
        boxShadow="lg"
        border="1px solid"
        borderColor="gray.200"
      >
        <Text fontWeight="bold" mb={2}>
          {moment(label).format('DD MMM YYYY')}
        </Text>
        {payload.map((pld: any, index: number) => (
          <Text key={index} color={pld.stroke}>
            {pld.name}: {pld.value.toLocaleString('id-ID', {
              style: 'currency',
              currency: 'IDR',
            })}
          </Text>
        ))}
      </Box>
    );
  }
  return null;
};

const TransactionCard = ({ data, filterDate }: Props) => {
  const chartData = data.dailyTrxResults
    .sort((a, b) => moment(a.date).valueOf() - moment(b.date).valueOf())
    .map(item => ({
      date: moment(item.date).valueOf(),
      value_cash_in: Number(item.value_cash_in) || 0,
      value_cash_out: Number(item.value_cash_out) || 0,
    }));

  // Calculate totals and percentages for transactions
  const totalTransactions =
    data.count_transaction.count_settled_transaction +
    data.count_transaction.count_paid_transaction +
    data.count_transaction.count_unpaid_transaction +
    data.count_transaction.count_failed_transaction;

  const settledPercentage = totalTransactions > 0
    ? ((data.count_transaction.count_settled_transaction / totalTransactions) * 100).toFixed(0) + '%'
    : '0%';
  const paidPercentage = totalTransactions > 0
    ? ((data.count_transaction.count_paid_transaction / totalTransactions) * 100).toFixed(0) + '%'
    : '0%';
  const unpaidPercentage = totalTransactions > 0
    ? ((data.count_transaction.count_unpaid_transaction / totalTransactions) * 100).toFixed(1) + '%'
    : '0%';
  const failedPercentage = totalTransactions > 0
    ? ((data.count_transaction.count_failed_transaction / totalTransactions) * 100).toFixed(2) + '%'
    : '0%';

  // Calculate totals and percentages for transfers
  const totalTransfers =
    data.count_transfer.count_send_money_success +
    data.count_transfer.count_send_money_on_process +
    data.count_transfer.count_send_money_failed;

  const successPercentage = totalTransfers > 0
    ? ((data.count_transfer.count_send_money_success / totalTransfers) * 100).toFixed(0) + '%'
    : '0%';
  const processPercentage = totalTransfers > 0
    ? ((data.count_transfer.count_send_money_on_process / totalTransfers) * 100).toFixed(0) + '%'
    : '0%';
  const transferFailedPercentage = totalTransfers > 0
    ? ((data.count_transfer.count_send_money_failed / totalTransfers) * 100).toFixed(0) + '%'
    : '0%';

  return (
    <>
      {/* Total Cashflow Card */}
      <Box bg="white" p={6} borderRadius="xl" shadow="lg" boxShadow="lg" mb={4}>
        <Text fontSize="xl" fontWeight="500" color="gray.700" mb={1}>
          Total Cashflow
        </Text>
        <Text fontSize="sm" color="gray.500" mb={6}>
          {filterDate.startDate} - {filterDate.endDate}
        </Text>

        <Grid templateColumns="1fr 1fr" gap={12}>
          {/* Total Transaction Section */}
          <Box>
            <Flex justify="space-between" align="baseline" mb={6}>
              <Text fontSize="lg" fontWeight="500" color="gray.600">
                Total Transaction
              </Text>
                <Box
                bg="#E6F0FA"
                px={4}
                py={2}
                borderRadius="md"
                display="flex"
                alignItems="center"
                >
                <Text fontSize="3xl" fontWeight="700" color="#0066CC">
                  {totalTransactions.toLocaleString()}
                </Text>
                </Box>
            </Flex>

            <Grid templateColumns="repeat(4, 1fr)" gap={4}>
              <StatItem
                label="Settled"
                value={data.count_transaction.count_settled_transaction}
                percentage={settledPercentage}
                color="#10B981"
              />
              <StatItem
                label="Paid"
                value={data.count_transaction.count_paid_transaction}
                percentage={paidPercentage}
                color="#3B82F6"
              />
              <StatItem
                label="Unpaid"
                value={data.count_transaction.count_unpaid_transaction}
                percentage={unpaidPercentage}
                color="#F59E0B"
              />
              <StatItem
                label="Failed"
                value={data.count_transaction.count_failed_transaction}
                percentage={failedPercentage}
                color="#EF4444"
              />
            </Grid>
          </Box>

          {/* Total Transfer Section */}
          <Box>
            <Flex justify="space-between" align="baseline" mb={6}>
              <Text fontSize="lg" fontWeight="500" color="gray.600">
                Total Transfer
              </Text>
              <Box
                bg="#FDE8EA"
                px={4}
                py={2}
                borderRadius="md"
                display="flex"
                alignItems="center"
              >
                <Text fontSize="3xl" fontWeight="700" color="#DC3545">
                  {totalTransfers.toLocaleString()}
                </Text>
              </Box>
            </Flex>

            <Grid templateColumns="repeat(3, 1fr)" gap={4}>
              <StatItem
                label="Success"
                value={data.count_transfer.count_send_money_success}
                percentage={successPercentage}
                color="#10B981"
              />
              <StatItem
                label="Process"
                value={data.count_transfer.count_send_money_on_process}
                percentage={processPercentage}
                color="#F59E0B"
              />
              <StatItem
                label="Failed"
                value={data.count_transfer.count_send_money_failed}
                percentage={transferFailedPercentage}
                color="#EF4444"
              />
            </Grid>
          </Box>
        </Grid>
      </Box>

      {/* Total Volume Transaction Chart */}
      <Box bg="white" p={6} borderRadius="xl" shadow="lg" boxShadow="lg">
        <Text fontSize="xl" fontWeight="500" color="gray.700" mb={1}>
          Total Volume Transaction
        </Text>
        <Text fontSize="sm" color="gray.500" mb={4}>
          {filterDate.startDate} - {filterDate.endDate}
        </Text>

        <Box height="400px">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <Legend
                align="center"
                verticalAlign="top"
                iconType="circle"
                iconSize={10}
                wrapperStyle={{ paddingBottom: '20px' }}
                formatter={(value, entry) => {
                  return <span style={{ fontSize: '10px', fontWeight: '500', color: 'black' }}>{value}</span>;
                }}
              />
              <XAxis
                dataKey="date"
                type="number"
                domain={['dataMin', 'dataMax']}
                tickFormatter={(timestamp) => {
                  return moment(timestamp).format('DD MMM');
                }}
                axisLine={false}
                tickLine={false}
                padding={{ left: 20, right: 20 }}
                ticks={chartData.map(item => item.date)}
                angle={-25}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tickFormatter={(value) => {
                  return new Intl.NumberFormat('id-ID', {
                    style: 'currency',
                    currency: 'IDR',
                    minimumFractionDigits: 0,
                    maximumFractionDigits: 0
                  }).format(value);
                }}
                domain={[0, 'auto']}
                width={80}
              />
              <Tooltip content={<CustomTooltip />} />
              <defs>
                <linearGradient id="colorCashIn" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#0085E4" stopOpacity={1} />
                  <stop offset="95%" stopColor="#0085E4" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="colorCashOut" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#E53E3E" stopOpacity={0.8} />
                  <stop offset="95%" stopColor="#E53E3E" stopOpacity={0} />
                </linearGradient>
              </defs>
              <Area
                type="linear"
                dataKey="value_cash_in"
                stroke="#0085E4"
                strokeWidth={2}
                dot={{ r: 4 }}
                activeDot={{ r: 6 }}
                name="Cash In"
                fill="url(#colorCashIn)"
              />
              <Area
                type="linear"
                dataKey="value_cash_out"
                stroke="#E53E3E"
                fill="url(#colorCashOut)"
                strokeWidth={2}
                dot={{ r: 4 }}
                activeDot={{ r: 6 }}
                name="Cash Out"
              />
            </AreaChart>
          </ResponsiveContainer>
        </Box>        {/* 
          Payment Method Summary
          just in case we need to show this again 
        */}
        {/* <Box mt={6}>
          <Text fontSize="md" fontWeight="500" mb={3}>
            Transaction by Payment Method
          </Text>
          <VStack align="stretch" spacing={2}>
            {data.transaction_by_payment_type.map((item, index) => (
              <Flex key={index} justify="space-between">
                <Text color="gray.600">
                  {item.payment_method?.name || 'Unknown'}
                </Text>
                <Text fontWeight="500">
                  {item.total.toLocaleString('id-ID', {
                    style: 'currency',
                    currency: 'IDR',
                  })}
                </Text>
              </Flex>
            ))}
          </VStack>
        </Box> */}
      </Box>
    </>
  );
};

export default TransactionCard;