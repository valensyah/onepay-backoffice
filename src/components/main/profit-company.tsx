import React from 'react';
import { ChakraProvider, Box, Flex, Text, Badge, Divider, Grid, Skeleton } from '@chakra-ui/react';

const formatIDR = (amount: number) => `Rp. ${amount.toLocaleString('id-ID')}`;

type Month = {
  label: string;
  amount: number;
  isNow?: boolean;
  role?: string;
  data?: any;
  loading?: boolean;
};

const MonthCard = ({ label, amount, isNow, role, data, loading }: Month) => {
  return (
    <Box
      flex="1"
      p={4}
      bg={isNow ? 'gray.50' : 'white'}
      border="2px"
      borderColor={isNow ? '#2394E5' : 'gray.200'}
      borderRadius="xl"
      boxShadow={isNow ? 'md' : 'none'}
      height="200px"
    >
      {/* Header: bulan + badge di kanan */}
      <Flex align="center" justify="space-between" mb={3}>
        <Skeleton
          isLoaded={!loading}
          height={loading ? '28px' : 'auto'}
          width={loading ? '80px' : 'auto'}
        >
          <Text fontSize="xl" fontWeight={500}>
            {label}
          </Text>
        </Skeleton>
        {isNow && (
          <Skeleton isLoaded={!loading} borderRadius="md">
            <Badge bg="#2394E5" color="white" fontSize="xs" px={2} py={1} borderRadius="md">
              NOW
            </Badge>
          </Skeleton>
        )}
      </Flex>

      {/* Ringkasan atas */}
      <Flex align="center" justify="space-between">
        <Skeleton
          isLoaded={!loading}
          height={loading ? '20px' : 'auto'}
          width={loading ? '60px' : 'auto'}
        >
          <Text fontSize="md" color="gray.700">
            Onepay
          </Text>
        </Skeleton>
        <Skeleton
          isLoaded={!loading}
          height={loading ? '24px' : 'auto'}
          width={loading ? '120px' : 'auto'}
        >
          <Text
            fontSize="lg"
            fontWeight={700}
            color="#2394E5"
            sx={{ fontVariantNumeric: 'tabular-nums' }}
          >
            {formatIDR(amount)}
          </Text>
        </Skeleton>
      </Flex>

      {/* Breakdown hanya tampil untuk admin */}
      {(role === 'management' || role === 'super admin') && (
        <>
          <Divider my={3} borderColor="gray.200" />
          <Grid
            templateColumns="1fr auto"
            rowGap={2}
            sx={{
              '& > *:nth-of-type(2n)': { textAlign: 'right', fontVariantNumeric: 'tabular-nums' },
            }}
          >
            <Skeleton
              isLoaded={!loading}
              height={loading ? '18px' : 'auto'}
              width={loading ? '80px' : 'auto'}
            >
              <Text color="gray.600">Aggregator</Text>
            </Skeleton>
            <Skeleton
              isLoaded={!loading}
              height={loading ? '18px' : 'auto'}
              width={loading ? '100px' : 'auto'}
            >
              <Text fontWeight={400}>{formatIDR(data?.profit_aggregator || 0)}</Text>
            </Skeleton>

            <Skeleton
              isLoaded={!loading}
              height={loading ? '18px' : 'auto'}
              width={loading ? '80px' : 'auto'}
            >
              <Text color="gray.600">Third Party</Text>
            </Skeleton>
            <Skeleton
              isLoaded={!loading}
              height={loading ? '18px' : 'auto'}
              width={loading ? '100px' : 'auto'}
            >
              <Text fontWeight={400}>{formatIDR(data?.profit_third_party || 0)}</Text>
            </Skeleton>

            <Skeleton
              isLoaded={!loading}
              height={loading ? '18px' : 'auto'}
              width={loading ? '80px' : 'auto'}
            >
              <Text color="gray.600">Team</Text>
            </Skeleton>
            <Skeleton
              isLoaded={!loading}
              height={loading ? '18px' : 'auto'}
              width={loading ? '100px' : 'auto'}
            >
              <Text fontWeight={400}>{formatIDR(data?.profit_team || 0)}</Text>
            </Skeleton>

            <Skeleton
              isLoaded={!loading}
              height={loading ? '18px' : 'auto'}
              width={loading ? '80px' : 'auto'}
            >
              <Text color="gray.600">Partner</Text>
            </Skeleton>
            <Skeleton
              isLoaded={!loading}
              height={loading ? '18px' : 'auto'}
              width={loading ? '100px' : 'auto'}
            >
              <Text fontWeight={400}>{formatIDR(data?.profit_partner || 0)}</Text>
            </Skeleton>
          </Grid>
        </>
      )}
    </Box>
  );
};

export default function ProfitOnepayMonthlyCard({
  role,
  profitFirstLoading,
  profitSecondLoading,
  profitThirdLoading,
  profitFourthLoading,
  profitFirstData,
  profitSecondData,
  profitThirdData,
  profitFourthData,
}: {
  role?: string;
  profitFirstLoading: boolean;
  profitSecondLoading: boolean;
  profitThirdLoading: boolean;
  profitFourthLoading: boolean;
  profitFirstData?: any;
  profitSecondData?: any;
  profitThirdData?: any;
  profitFourthData?: any;
}) {
  return (
    <ChakraProvider>
      <Box bg="white" p={6} borderRadius="xl" boxShadow="lg">
        <Skeleton
          isLoaded={!profitFirstLoading || !profitSecondLoading || !profitThirdLoading || !profitFourthLoading}
          height={profitFirstLoading || profitSecondLoading || profitThirdLoading || profitFourthLoading ? '28px' : 'auto'}
          width={profitFirstLoading || profitSecondLoading || profitThirdLoading || profitFourthLoading ? '150px' : 'auto'}
          mb={1}
        >
          <Text fontSize="xl" fontWeight={600} color="gray.700" mb={1}>
            Profit Onepay
          </Text>
        </Skeleton>
        <Skeleton
          isLoaded={!profitFirstLoading || !profitSecondLoading || !profitThirdLoading || !profitFourthLoading}
          height={profitFirstLoading || profitSecondLoading || profitThirdLoading || profitFourthLoading ? '20px' : 'auto'}
          width={profitFirstLoading || profitSecondLoading || profitThirdLoading || profitFourthLoading ? '80%' : 'auto'}
          mb={6}
        >
          <Text fontSize="sm" color="gray.500" mb={6}>
            Sharing Profit is the remaining income after margin calculation and deduction of all
            expenses.
          </Text>
        </Skeleton>

        <Flex gap={3} wrap="wrap" direction={'row'}>
          {/* First Month */}
          <Skeleton isLoaded={!profitFirstLoading} flex="1" height="200px" borderRadius="xl" minWidth="200px">
            <MonthCard
              label={profitFirstData ? profitFirstData.month_name || '' : ''}             
              amount={profitFirstData ? profitFirstData?.profit_company || 0 : 0}
              isNow={true}
              role={role}
              data={profitFirstData}
              loading={profitFirstLoading}
            />
          </Skeleton>
          {/* Second Month */}
          <Skeleton isLoaded={!profitSecondLoading} flex="1" height="200px" borderRadius="xl" minWidth="200px">
            <MonthCard
              label={profitSecondData ? profitSecondData.month_name || '' : ''}             
              amount={profitSecondData ? profitSecondData?.profit_company || 0 : 0}
              isNow={false}
              role={role}
              data={profitSecondData}
              loading={profitSecondLoading}
            />
          </Skeleton>
          {/* Third Month */}
          <Skeleton isLoaded={!profitThirdLoading} flex="1" height="200px" borderRadius="xl" minWidth="200px">
            <MonthCard
              label={profitThirdData ? profitThirdData.month_name || '' : ''}             
              amount={profitThirdData ? profitThirdData?.profit_company || 0 : 0}
              isNow={false}
              role={role}
              data={profitThirdData}
              loading={profitThirdLoading}
            />
          </Skeleton>
          {/* Fourth Month */}
          <Skeleton isLoaded={!profitFourthLoading} flex="1" height="200px" borderRadius="xl" minWidth="200px">
            <MonthCard
              label={profitFourthData ? profitFourthData.month_name || '' : ''}             
              amount={profitFourthData ? profitFourthData?.profit_company || 0 : 0}
              isNow={false}
              role={role}
              data={profitFourthData}
              loading={profitFourthLoading}
            />
          </Skeleton>
        </Flex>
      </Box>
    </ChakraProvider>
  );
}
