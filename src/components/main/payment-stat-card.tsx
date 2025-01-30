import React from 'react';
import {
  Box,
  Text,
  Flex,
  Link,
  Avatar,
  VStack,
  HStack,
  Progress,
  Divider,
  Select
} from '@chakra-ui/react';
import { DashboardData } from './interface';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import moment from 'moment';
import { currencyFormatter } from '@/util';

interface Props {
  data: DashboardData.SummaryDashboard;
  filterDate?: string;
}

// Colors for pie chart
const COLORS = ['#4C4CFF', '#FFD700', '#6B46C1', '#E53E3E'];

const CustomTooltip = ({ active, payload }: any) => {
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
        <Text fontWeight="500">
          {payload[0].name}
        </Text>
        <Text>
          {payload[0].value.toLocaleString('id-ID', {
            style: 'currency',
            currency: 'IDR',
          })}
        </Text>
      </Box>
    );
  }
  return null;
};

const PaymentTypeSection = ({ data }: Props) => {
  // Transform payment type data for pie chart
  const pieData = data.transaction_by_payment_type.map(item => ({
    name: item.payment_method?.name || 'Unknown',
    value: Number(item.total),
  }));;

  return (
    <Box bg="white" p={6} borderRadius="xl" shadow="sm" boxShadow={'lg'} maxHeight={'246px'} flex={{base: 1/2, md: 1/3}}>
      <Text fontSize="xl" fontWeight="500" color="gray.700" mb={6}>
        Top Payment Type
      </Text>

      <Box height="100px" justifyItems={'center'}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={pieData}
              cx="50%"
              cy="50%"
              innerRadius={0}
              outerRadius={50}
              fill="#8884d8"
              paddingAngle={2}
              dataKey="value"
            >
              {pieData.map((entry, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={COLORS[index % COLORS.length]}
                />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
          </PieChart>
        </ResponsiveContainer>
      </Box>

      <Flex align={'center'} w={'100%'} mt={6} justifyContent={'center'} gap={'24px'}>
        {pieData.map((item, index) => (
          <Flex key={index} direction={'column'} align={'center'}>
            <Box
              w="3"
              h="3"
              bg={COLORS[index % COLORS.length]}
              mr={2}
            />
            <Text fontSize="sm">{item.name}</Text>
          </Flex>
        ))}
      </Flex>
    </Box>
  );
};

const MerchantSection = ({ data }: Props) => {
  return (
    <Box bg="white" p={6} borderRadius="xl" shadow="sm" boxShadow={'lg'} flex={1}>
      <Flex justify="space-between" align="center" mb={6}>
        <Text fontSize="xl" fontWeight="500" color="gray.700">
          Latest Verified Merchant
        </Text>
        <Link
          href="/main/merchant-production"
          color="blue.400"
          fontSize="sm"
          fontWeight="500"
        >
          View All Merchant
        </Link>
      </Flex>

      <VStack spacing={4} align="stretch">
        {data.latest_verified_merchant.map((merchant, index) => (
          <Flex key={index} align="center">
            <Avatar
              src={merchant.logo || ''} // Update with your actual logo field
              name={merchant.name}
              size="md"
              mr={4}
            />
            <Box>
              <Text fontWeight="500">{merchant.name}</Text>
            </Box>
          </Flex>
        ))}
      </VStack>
    </Box>
  );
};

interface MonitoringThresholdsProps {
  currentTransaction: number;
  thresholdTransaction: number;
  date: string;
  onThresholdChange: (value: string) => void;
}

const MonitoringPaymentThresholds: React.FC<MonitoringThresholdsProps> = ({
  currentTransaction,
  thresholdTransaction,
  date,
  onThresholdChange,
}) => {
  // Calculate percentage
  const percentage = Math.min(
    Math.round((currentTransaction / thresholdTransaction) * 100),
    100
  ) || 0; 

  return (
    <Box
      bg="white"
      p={6}
      borderRadius="xl"
      boxShadow="sm"
      flex={{ base: 1, md: 2/3}}
    >
      <Flex justify="space-between" align="center" mb={2}>
        <HStack spacing={4}>
          <Text
            fontSize="2xl"
            fontWeight="500"
            color="gray.700"
          >
            Monitoring Payment Thresholds
          </Text>
          <Text
            fontSize="md"
            color="gray.500"
          >
            {date}
          </Text>
        </HStack>
        {/* Hidde will use when pg can slect */}
        <Select
          value={thresholdTransaction}
          onChange={(e) => onThresholdChange(e.target.value)}
          width="200px"
          size="md"
          borderRadius="full"
        >
          <option value="20" selected={thresholdTransaction == 20}>BRICK +20%</option>
          <option value="30" selected={thresholdTransaction == 30}>BRICK +30%</option>
          <option value="40" selected={thresholdTransaction == 40}>BRICK +40%</option>
        </Select>
      </Flex>
      <Divider mb={2} color={'#D4D4D4'} />

      <Flex  mb={8}>
        <VStack align="start" spacing={1} flex={1}>
          <HStack spacing={1}>
            <Text color="gray.500" fontSize="2xl">
              IDR
            </Text>
            <Text
              color="#0085E4"
              fontSize="4xl"
              fontWeight="bold"
              lineHeight="1"
            >
              {Intl.NumberFormat('id-ID').format(currentTransaction)}
            </Text>
          </HStack>
          <Text color="gray.500" fontSize="sm">
            current transaction
          </Text>
        </VStack>
        <Divider
          orientation="vertical"
          height="60px"
          borderColor="#D4D4D4"
        />
        <VStack align="start" spacing={1} pl={6} flex={1}>
          <HStack spacing={1}>
            <Text color="gray.500" fontSize="2xl">
              IDR
            </Text>
            <Text
              color="gray.700"
              fontSize="4xl"
              fontWeight="bold"
              lineHeight="1"
            >
              {Intl.NumberFormat('id-ID').format(thresholdTransaction)}
            </Text>
          </HStack>
          <Text color="gray.500" fontSize="sm">
            Thresholds Transaction
          </Text>
        </VStack>
      </Flex>

      <Box position="relative">
        <Progress
          value={percentage}
          size="lg"
          borderRadius="full"
          colorScheme="blue"
          max={100}
          bg="#EFF6F7"
          height="40px"
        >
          <Flex position={'absolute'} left="0" top="0" height={'100%'} width={percentage == 0 ? '100%' : `${percentage}%`} background={'transparent'}>
            <Text
              position="absolute"
              left="50%"
              top="50%"
              transform="translate(-50%, -50%)"
              color={percentage == 0 ? 'black' : 'white'}
              fontWeight="bold"
              fontSize="13px"
            >
              {percentage}%
            </Text>
          </Flex>
        </Progress>
      </Box>
    </Box>
  );
};



const PaymentStatCard = ({ data, filterDate }: Props) => {
  return (
    <Flex gap={6} direction={'column'}>
      <Flex gap={6}>
      <MonitoringPaymentThresholds
          currentTransaction={data.pg_daily_stats}
          thresholdTransaction={data.max_daily_amount}
          date={filterDate ? filterDate : moment(new Date()).format('DD MMM YYYY')}
          onThresholdChange={(value) => {
            console.log(value);
          }}
        />
        <PaymentTypeSection data={data} />
      </Flex>
      {/*
        comment this component just incase need to use 
        <MerchantSection data={data} /> 
      */}
    </Flex>
  );
};

export default PaymentStatCard;