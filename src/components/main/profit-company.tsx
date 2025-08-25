import React from 'react';
import { ChakraProvider, Box, Flex, Text, Badge, Divider, Grid } from '@chakra-ui/react';

const formatIDR = (amount: number) => `Rp. ${amount.toLocaleString('id-ID')}`;

type Month = {
  label: string;
  amount: number;
  isNow?: boolean;
  role?: string;
  data?: any; // Assuming data is passed but not used in this component
};

const MonthCard = ({ label, amount, isNow, role, data }: Month) => {
  console.log('MonthCard data for', label, ':', data);
  return (
    <Box
      flex="1"
      p={4}
      bg={isNow ? 'gray.50' : 'white'}
      border="2px"
      borderColor={isNow ? '#2394E5' : 'gray.200'}
      borderRadius="xl"
      boxShadow={isNow ? 'md' : 'none'}
    >
      {/* Header: bulan + badge di kanan */}
      <Flex align="center" justify="space-between" mb={3}>
        <Text fontSize="xl" fontWeight={500}>
          {label}
        </Text>
        {isNow && (
          <Badge bg="#2394E5" color="white" fontSize="xs" px={2} py={1} borderRadius="md">
            NOW
          </Badge>
        )}
      </Flex>

      {/* Ringkasan atas */}
      <Flex align="center" justify="space-between">
        <Text fontSize="md" color="gray.700">
          Onepay
        </Text>
        <Text
          fontSize="lg"
          fontWeight={700}
          color="#2394E5"
          sx={{ fontVariantNumeric: 'tabular-nums' }}
        >
          {formatIDR(amount)}
        </Text>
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
            <Text color="gray.600">Aggregator</Text>
            <Text fontWeight={400}>{formatIDR(data?.profit_aggregator || 0)}</Text>

            <Text color="gray.600">Third Party</Text>
            <Text fontWeight={400}>{formatIDR(data?.profit_third_party || 0)}</Text>

            <Text color="gray.600">Team</Text>
            <Text fontWeight={400}>{formatIDR(data?.profit_team || 0)}</Text>

            <Text color="gray.600">Partner</Text>
            <Text fontWeight={400}>{formatIDR(data?.profit_company || 0)}</Text>
          </Grid>
        </>
      )}
    </Box>
  );
};

export default function ProfitOnepayMonthlyCard({ data, role }: { data?: MonthData[]; role?: string }) {
  console.log('ProfitOnepayMonthlyCard data : ', data);
  const months: Month[] = data
    ? data.map((monthData: MonthData, index: number) => ({
        label: monthData.month_name,
        amount: monthData.profit_company ?? 0,
        isNow: index === data.length - 1, // Last month is current
        role,
        data: monthData, // Pass full data for breakdown
      }))
    : [
        { label: 'August', amount: 120_000_000, isNow: true, role },
        { label: 'July', amount: 120_000_000, role },
        { label: 'June', amount: 120_000_000, role },
        { label: 'May', amount: 95_000_000, role },
      ];

  return (
    <ChakraProvider>
      <Box bg="white" p={6} borderRadius="xl" boxShadow="lg">
        <Text fontSize="xl" fontWeight={600} color="gray.700" mb={1}>
          Profit Onepay
        </Text>
        <Text fontSize="sm" color="gray.500" mb={6}>
          Sharing Profit is the remaining income after margin calculation and deduction of all
          expenses.
        </Text>

        <Flex gap={3} wrap="wrap">
          {months
            .slice()
            .reverse()
            .map((m, index) => (
              <MonthCard key={`${m.label}-${index}`} {...m} role={role} data={m.data} />
            ))}
        </Flex>
      </Box>
    </ChakraProvider>
  );
}
