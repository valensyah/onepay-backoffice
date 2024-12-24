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
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import { DashboardData } from './interface';
import moment from 'moment';

interface Props {
  data: DashboardData.SummaryDashboard;
  dateRange: {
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

const TransactionCard = ({ data, dateRange }: Props) => {
  // Transform daily transaction data for the chart
  const chartData = data.dailyTrxResults
  .sort((a, b) => moment(a.date).valueOf() - moment(b.date).valueOf())
  .map(item => ({
    date: moment(item.date).valueOf(),
    value_cash_in: item.value_cash_in || 0,
    value_cash_out: item.value_cash_out || 0,
  }));

  console.log("chartData", chartData);
  console.log("data di anaknya", data);
  console.log("dateRange", dateRange);

  // dummy data
  // const chartData = [
  //   { date: 1627699200000, value_cash_in: null, value_cash_out: 50000000 },
  //   { date: 1627785600000, value_cash_in: 200000000, value_cash_out: 100000000 },
  //   { date: 1627872000000, value_cash_in: 300000000, value_cash_out: 150000000 },
  //   { date: 1627958400000, value_cash_in: 400000000, value_cash_out: 200000000 },
  //   { date: 1628044800000, value_cash_in: 500000000, value_cash_out: 250000000 },
  //   { date: 1628131200000, value_cash_in: 600000000, value_cash_out: 300000000 },
  //   { date: 1628217600000, value_cash_in: 700000000, value_cash_out: 350000000 },
  // ];


  return (
    <Grid
      templateColumns="300px 1fr"
      gap={'16px'}
    >
      {/* Left Side - Statistics */}
      <VStack w={'100%'} align="stretch" spacing={4} boxShadow={'lg'} borderRadius={'lg'}>
        <StatSection
          title="Total Transaction"
          date={`${dateRange.startDate} till ${dateRange.endDate}`}
        >
          <StatItem
            label="Paid"
            value={data.count_transaction.count_paid_transaction}
          />
          <StatItem
            label="Settled"
            value={data.count_transaction.count_settled_transaction}
          />
          <StatItem
            label="Unpaid"
            value={data.count_transaction.count_unpaid_transaction}
          />
          <StatItem
            label="Failed"
            value={data.count_transaction.count_failed_transaction}
          />
        </StatSection>

        <StatSection
          title="Total Transfer"
          date={`${dateRange.startDate} till ${dateRange.endDate}`}
        >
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
        </StatSection>
      </VStack>

      {/* Right Side - Graph */}
      <Box bg="white" p={6} borderRadius="xl" shadow="sm" boxShadow={'lg'}>
        <Text fontSize="xl" fontWeight="500" color="gray.700" mb={1}>
          Total Volume Transaction
        </Text>
        <Text fontSize="sm" color="gray.500" mb={4}>
          {dateRange.startDate} till {dateRange.endDate}
        </Text>

        <Box height="400px">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <Legend
                align="center"
                verticalAlign="top"
                iconType="circle"
                wrapperStyle={{ paddingBottom: '20px' }}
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
                // Tambahkan ini untuk memastikan rentang nilai yang tepat
                domain={[0, 'auto']}
              />
              <Tooltip content={<CustomTooltip />} />
              <Line
                type="monotone"
                dataKey="value_cash_in"
                stroke="#3182CE"
                strokeWidth={2}
                dot={{ r: 4 }}
                activeDot={{ r: 6 }}
                name="Cash In"
              />
              <Line
                type="monotone"
                dataKey="value_cash_out"
                stroke="#E53E3E"
                strokeWidth={2}
                dot={{ r: 4 }}
                activeDot={{ r: 6 }}
                name="Cash Out"
              />
            </LineChart>
          </ResponsiveContainer>
        </Box>

        {/* 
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
    </Grid>
  );
};

export default TransactionCard;