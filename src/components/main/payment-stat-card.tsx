import React from 'react';
import {
  Box,
  Grid,
  Text,
  Flex,
  Link,
  Avatar,
  VStack,
} from '@chakra-ui/react';
import { DashboardData } from './interface';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';

interface Props {
  data: DashboardData.SummaryDashboard;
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
    <Box bg="white" p={6} borderRadius="xl" shadow="sm" boxShadow={'lg'}>
      <Text fontSize="xl" fontWeight="500" color="gray.700" mb={6}>
        Top Payment Type
      </Text>

      <Box height="300px" justifyItems={'center'}> 
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={pieData}
              cx="50%"
              cy="50%"
              innerRadius={0}
              outerRadius={100}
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

      <Flex align={'center'}  w={'100%'} mt={6} justifyContent={'center'} gap={'24px'}>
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
    <Box bg="white" p={6} borderRadius="xl" shadow="sm" boxShadow={'lg'}>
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

const PaymentStatCard = ({ data }: Props) => {
  return (
    <Grid templateColumns="repeat(2, 1fr)" gap={6}>
      <PaymentTypeSection data={data} />
      <MerchantSection data={data} />
    </Grid>
  );
};

export default PaymentStatCard;