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

const StatItem = ({ label, value }: { label: string; value: number }) => (
  <Flex justify="space-between" width="100%">
    <Text color="gray.600">{label}</Text>
    <Text fontWeight="600" color="gray.700">
      {value || 0}
    </Text>
  </Flex>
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

  return (
    <>
      {/* Total Cashflow Card */}
      <Box bg="white" p={6} borderRadius="xl" shadow="lg" boxShadow="lg" mb={4}>
        <StatSection
          title="Total Cashflow"
          date={`${filterDate.startDate} - ${filterDate.endDate}`}
        >
          <Grid templateColumns="1fr 1fr" gap={8}>
            <Box>
              <Text fontSize="lg" fontWeight="700" color="#0066CC" mb={3}>
                1.500
              </Text>
              <Text fontSize="md" fontWeight="600" color="gray.700" mb={3}>
                Total Transaction
              </Text>
              <VStack spacing={2} align="stretch">
                <StatItem
                  label="Settled"
                  value={data.count_transaction.count_settled_transaction}
                />
                <StatItem
                  label="Paid"
                  value={data.count_transaction.count_paid_transaction}
                />
                <StatItem
                  label="Unpaid"
                  value={data.count_transaction.count_unpaid_transaction}
                />
                <StatItem
                  label="Failed"
                  value={data.count_transaction.count_failed_transaction}
                />
              </VStack>
            </Box>

            <Box>
              <Text fontSize="lg" fontWeight="700" color="#DC3545" mb={3}>
                400
              </Text>
              <Text fontSize="md" fontWeight="600" color="gray.700" mb={3}>
                Total Transfer
              </Text>
              <VStack spacing={2} align="stretch">
                <StatItem
                  label="Success"
                  value={data.count_transfer.count_send_money_success}
                />
                <StatItem
                  label="Process"
                  value={data.count_transfer.count_send_money_on_process}
                />
                <StatItem
                  label="Failed"
                  value={data.count_transfer.count_send_money_failed}
                />
              </VStack>
            </Box>
          </Grid>
        </StatSection>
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