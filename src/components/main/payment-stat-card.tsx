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
  Select,
  Image,
  Skeleton,
  SkeletonCircle,
} from '@chakra-ui/react';
import { DashboardData } from './interface';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import moment from 'moment';
import { SingleDatepicker } from 'chakra-dayzed-datepicker';
import { InputIconContainer } from '../form/InputIconContainer';

interface Props {
  data: DashboardData.SummaryDashboard;
  selectedPgTreshold: DashboardData.PgDailyLimit;
  selectedPgTresholdDate: Date;
  onSelectedPgTresholdChange: (value: DashboardData.PgDailyLimit) => void;
  onSelectedPgTresholdDateChange: (value: Date) => void;
  loading?: boolean;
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
        <Text fontWeight="500">{payload[0].name}</Text>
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

interface PaymentTypeSectionProps {
  data: DashboardData.SummaryDashboard;
  loading?: boolean;
}

const PaymentTypeSection = ({ data, loading }: PaymentTypeSectionProps) => {
  // Transform payment type data for pie chart
  const pieData =
    data.transaction_by_payment_type &&
    data.transaction_by_payment_type.map((item) => ({
      name: item.payment_method?.name || 'Unknown',
      value: Number(item.total),
    }));

  const isEmpty = !pieData || pieData.length === 0;

  return (
    <Box
      bg="white"
      p={6}
      borderRadius="xl"
      shadow="sm"
      boxShadow={'lg'}
      maxHeight={'270px'}
      flex={{ base: 1 / 2, md: 1 / 3 }}
    >
      <Skeleton
        isLoaded={!loading}
        height={loading ? '28px' : 'auto'}
        width={loading ? '180px' : 'auto'}
        mb={6}
      >
        <Text fontSize="xl" fontWeight="500" color="gray.700" mb={6}>
          Top Payment Type
        </Text>
      </Skeleton>
      <Box height="100px" justifyItems={'center'}>
        {loading ? (
          <Flex align="center" justify="center" height="100%">
            <SkeletonCircle size="100" />
          </Flex>
        ) : isEmpty ? (
          <Flex align="center" justify="center" height="100%">
            <Text color="gray.400" fontSize="md">
              No payment type data
            </Text>
          </Flex>
        ) : (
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
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
            </PieChart>
          </ResponsiveContainer>
        )}
      </Box>
      {!isEmpty && !loading && (
        <Flex align={'center'} w={'100%'} mt={6} justifyContent={'center'} gap={'24px'}>
          {pieData.map((item, index) => (
            <Flex key={index} direction={'column'} align={'center'}>
              <Box w="3" h="3" bg={COLORS[index % COLORS.length]} mr={2} />
              <Text fontSize="sm">{item.name}</Text>
            </Flex>
          ))}
        </Flex>
      )}
      {loading && (
        <Flex align={'center'} w={'100%'} mt={6} justifyContent={'center'} gap={'24px'}>
          {[1, 2, 3].map((index) => (
            <Skeleton key={index} height="40px" width="60px" />
          ))}
        </Flex>
      )}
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
        <Link href="/main/merchant-production" color="blue.400" fontSize="sm" fontWeight="500">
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
  currentPgDaily: DashboardData.PgDailyLimit;
  data: DashboardData.SummaryDashboard;
  selectedPgTresholdDate: Date;
  onThresholdChange: (value: DashboardData.PgDailyLimit) => void;
  onSelectedPgTresholdDateChange: (value: Date) => void;
  loading?: boolean;
}

const MonitoringPaymentThresholds: React.FC<MonitoringThresholdsProps> = ({
  currentPgDaily,
  selectedPgTresholdDate,
  onSelectedPgTresholdDateChange,
  data,
  onThresholdChange,
  loading,
}) => {
  const percentage =
    Math.round(
      (Number(currentPgDaily?.pg_daily_stats) / Number(currentPgDaily?.max_daily_amount)) * 100
    ) || 0;
  return (
    <Box bg="white" p={6} borderRadius="xl" boxShadow="sm" flex={{ base: 1, md: 2 / 3 }}>
      <Flex justify="space-between" align="center" mb={2}>
        <HStack spacing={4}>
          <Skeleton
            isLoaded={!loading}
            height={loading ? '32px' : 'auto'}
            width={loading ? '300px' : 'auto'}
          >
            <Text fontSize="2xl" fontWeight="500" color="gray.700">
              Monitoring Payment Thresholds
            </Text>
          </Skeleton>
        </HStack>
        {/* Hidde will use when pg can slect */}
        <Flex gap={'8px'}>
          <Skeleton isLoaded={!loading} borderRadius="16px">
            <Select
              value={currentPgDaily?.pg_id}
              onChange={(e) => {
                const pgDaily = data.pg_daily_limit_stats.find(
                  (pg) => pg?.pg_id.toString() === e.target.value
                );
                if (pgDaily) {
                  onThresholdChange(pgDaily);
                }
              }}
              width="200px"
              size="md"
              borderRadius="16px"
            >
              {data.pg_daily_limit_stats.map((pg) => (
                <option
                  key={pg.pg_id}
                  value={pg.pg_id}
                  selected={pg.pg_id === currentPgDaily?.pg_id}
                >
                  {pg?.pg_name}
                </option>
              ))}
            </Select>
          </Skeleton>
          <Skeleton isLoaded={!loading} borderRadius="16px">
            <InputIconContainer
              rightItem={
                <Image
                  mr={'12px'}
                  w={'20px'}
                  h={'20px'}
                  objectFit={'contain'}
                  src={'/icons/icon-calendar.svg'}
                />
              }
              style={{ width: '150px' }}
            >
              <SingleDatepicker
                propsConfigs={{
                  inputProps: {
                    style: {
                      border: 'solid 1px #A0A3BD !important',
                      borderRadius: '16px',
                      padding: '14px !important',
                    },
                  },
                }}
                onDateChange={onSelectedPgTresholdDateChange}
                maxDate={moment().toDate()}
                date={selectedPgTresholdDate}
              />
            </InputIconContainer>
          </Skeleton>
        </Flex>
      </Flex>
      <Divider mb={2} color={'#D4D4D4'} />

      <Flex mb={8}>
        <VStack align="start" spacing={1} flex={1}>
          <HStack spacing={1}>
            <Skeleton isLoaded={!loading} height={loading ? '48px' : 'auto'}>
              <Text color="gray.500" fontSize="2xl">
                Rp.
              </Text>
            </Skeleton>
            <Skeleton
              isLoaded={!loading}
              height={loading ? '48px' : 'auto'}
              width={loading ? '150px' : 'auto'}
            >
              <Text color="#0085E4" fontSize="4xl" fontWeight="bold" lineHeight="1">
                {Intl.NumberFormat('id-ID').format(currentPgDaily?.pg_daily_stats || 0)}
              </Text>
            </Skeleton>
          </HStack>
          <Skeleton
            isLoaded={!loading}
            height={loading ? '20px' : 'auto'}
            width={loading ? '140px' : 'auto'}
          >
            <Text color="gray.500" fontSize="sm">
              current transaction
            </Text>
          </Skeleton>
        </VStack>
        <Divider orientation="vertical" height="60px" borderColor="#D4D4D4" />
        <VStack align="start" spacing={1} pl={6} flex={1}>
          <HStack spacing={1}>
            <Skeleton isLoaded={!loading} height={loading ? '48px' : 'auto'}>
              <Text color="gray.500" fontSize="2xl">
                Rp.
              </Text>
            </Skeleton>
            <Skeleton
              isLoaded={!loading}
              height={loading ? '48px' : 'auto'}
              width={loading ? '150px' : 'auto'}
            >
              <Text color="gray.700" fontSize="4xl" fontWeight="bold" lineHeight="1">
                {Intl.NumberFormat('id-ID').format(currentPgDaily?.max_daily_amount || 0)}
              </Text>
            </Skeleton>
          </HStack>
          <Skeleton
            isLoaded={!loading}
            height={loading ? '20px' : 'auto'}
            width={loading ? '160px' : 'auto'}
          >
            <Text color="gray.500" fontSize="sm">
              Thresholds Transaction
            </Text>
          </Skeleton>
        </VStack>
      </Flex>

      <Box position="relative">
        <Skeleton isLoaded={!loading} borderRadius="full" height="40px">
          <Progress
            value={percentage}
            size="lg"
            borderRadius="full"
            colorScheme="blue"
            max={100}
            bg="#EFF6F7"
            height="40px"
          >
            <Flex
              position={'absolute'}
              left="0"
              top="0"
              height={'100%'}
              width={percentage == 0 ? '100%' : `${percentage}%`}
              background={'transparent'}
            >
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
        </Skeleton>
      </Box>
    </Box>
  );
};

const PaymentStatCard = ({
  data,
  selectedPgTresholdDate,
  selectedPgTreshold,
  onSelectedPgTresholdChange,
  onSelectedPgTresholdDateChange,
  loading,
}: Props) => {
  return (
    <Flex gap={6} direction={'column'}>
      <Flex gap={6}>
        {data && (
          <>
            <MonitoringPaymentThresholds
              data={data}
              currentPgDaily={selectedPgTreshold}
              selectedPgTresholdDate={selectedPgTresholdDate || new Date()}
              onThresholdChange={(value) => {
                onSelectedPgTresholdChange(value);
              }}
              onSelectedPgTresholdDateChange={(value) => {
                onSelectedPgTresholdDateChange(value);
              }}
              loading={loading}
            />
            <PaymentTypeSection data={data} loading={loading} />
          </>
        )}
      </Flex>
      {/*
        comment this component just incase need to use 
        <MerchantSection data={data} /> 
      */}
    </Flex>
  );
};

export default PaymentStatCard;
