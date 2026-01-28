import React from 'react';
import { Box, Grid, Text, VStack, Flex, Skeleton } from '@chakra-ui/react';
import { DashboardData } from './interface';
import moment from 'moment';

interface Props {
  filterDate: {
    startDate: string;
    endDate: string;
  };
  loadingCountTransfer?: boolean;
  loadingCountTransaction?: boolean;
  countTransactionData: DashboardData.CountTransactionData;
  countTransferData: DashboardData.CountTransferData;
}

const StatItem = ({
  label,
  value,
  percentage,
  color,
}: {
  label: string;
  value: string;
  percentage?: string;
  color?: string;
}) => (
  <VStack spacing={2} align="flex-start">
    <Text fontSize="sm" color="gray.500" fontWeight="500">
      {label}
    </Text>
    <VStack spacing={2} align="flex-start">
      <Text fontSize="xl" fontWeight="700" color="gray.800">
        {value || 0}
      </Text>
      {percentage && (
        <VStack spacing={1} align="flex-start">
          <Box height="2px" width="20px" bg={color || 'gray.300'} borderRadius="1px" />
          <Text fontSize="2xs" color={color || 'gray.500'} fontWeight="600">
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
  children,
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
            {pld.name}:{' '}
            {pld.value.toLocaleString('id-ID', {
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

const TransactionCard = ({ countTransactionData, countTransferData, filterDate, loadingCountTransaction, loadingCountTransfer }: Props) => {
  // Calculate totals and percentages for transactions
  const totalTransactions =
    Number(countTransactionData.count_transaction.count_settled_transaction) +
    Number(countTransactionData.count_transaction.count_paid_transaction) +
    Number(countTransactionData.count_transaction.count_unpaid_transaction) +
    Number(countTransactionData.count_transaction.count_failed_transaction);

  const settledPercentage =
    totalTransactions > 0
      ? (
          (Number(countTransactionData.count_transaction.count_settled_transaction) / totalTransactions) *
          100
        ).toFixed(0) + '%'
      : '0%';
  const paidPercentage =
    totalTransactions > 0
      ? ((Number(countTransactionData.count_transaction.count_paid_transaction) / totalTransactions) * 100).toFixed(
          0
        ) + '%'
      : '0%';
  const unpaidPercentage =
    totalTransactions > 0
      ? (
          (Number(countTransactionData.count_transaction.count_unpaid_transaction) / totalTransactions) *
          100
        ).toFixed(1) + '%'
      : '0%';
  const failedPercentage =
    totalTransactions > 0
      ? (
          (Number(countTransactionData.count_transaction.count_failed_transaction) / totalTransactions) *
          100
        ).toFixed(2) + '%'
      : '0%';

  // Calculate totals and percentages for transfers
  const totalTransfers =
    Number(countTransferData.count_transfer.count_send_money_success) +
    Number(countTransferData.count_transfer.count_send_money_on_process) +
    Number(countTransferData.count_transfer.count_send_money_failed);

  const successPercentage =
    totalTransfers > 0
      ? ((Number(countTransferData.count_transfer.count_send_money_success) / totalTransfers) * 100).toFixed(0) +
        '%'
      : '0%';
  const processPercentage =
    totalTransfers > 0
      ? ((Number(countTransferData.count_transfer.count_send_money_on_process) / totalTransfers) * 100).toFixed(
          0
        ) + '%'
      : '0%';
  const transferFailedPercentage =
    totalTransfers > 0
      ? ((Number(countTransferData.count_transfer.count_send_money_failed) / totalTransfers) * 100).toFixed(0) +
        '%'
      : '0%';

  return (
    <>
      {/* Total Cashflow Card */}
      <Box bg="white" p={6} borderRadius="xl" shadow="lg" boxShadow="lg">
        <Flex align="center" mb={1}>
          <Skeleton
            isLoaded={!loadingCountTransaction || !loadingCountTransfer}
            height={!loadingCountTransaction || !loadingCountTransfer ? '28px' : 'auto'}
            width={!loadingCountTransaction || !loadingCountTransfer ? '150px' : 'auto'}
            mr={4}
          >
            <Text fontSize="xl" fontWeight="500" color="gray.700" mr={4}>
              Total Cashflow
            </Text>
          </Skeleton>
          <Skeleton
            isLoaded={!!loadingCountTransaction || !loadingCountTransfer}
            height={!loadingCountTransaction || !loadingCountTransfer ? '20px' : 'auto'}
            width={!loadingCountTransaction || !loadingCountTransfer ? '200px' : 'auto'}
          >
            <Text fontSize="sm" color="gray.500">
              {filterDate.startDate} - {filterDate.endDate}
            </Text>
          </Skeleton>
        </Flex>

        <Grid templateColumns="1fr auto 1fr" gap={12}>
          {/* Total Transaction Section */}
          <Box>
            <Flex justify="space-between" align="baseline" mb={6}>
              <Skeleton isLoaded={!loadingCountTransaction} height={loadingCountTransaction ? '24px' : 'auto'}>
                <Text fontSize="lg" fontWeight="500" color="gray.600">
                  Total Transaction
                </Text>
              </Skeleton>
              <Skeleton isLoaded={!loadingCountTransaction} borderRadius="md">
                <Box
                  bg="#E6F0FA"
                  px={4}
                  py={0}
                  borderRadius="md"
                  display="flex"
                  alignItems="center"
                >
                  <Text fontSize="3xl" fontWeight="700" color="#0066CC">
                    {totalTransactions.toLocaleString('en-US')}
                  </Text>
                </Box>
              </Skeleton>
            </Flex>

            <Grid templateColumns="repeat(4, 1fr)" gap={4}>
              <Skeleton isLoaded={!loadingCountTransaction} height={loadingCountTransaction ? '100px' : 'auto'} borderRadius="md">
                <StatItem
                  label="Settled"
                  value={Number(countTransactionData.count_transaction.count_settled_transaction).toLocaleString(
                    'en-US'
                  )}
                  percentage={settledPercentage}
                  color="#10B981"
                />
              </Skeleton>
              <Skeleton isLoaded={!loadingCountTransaction} height={loadingCountTransaction ? '100px' : 'auto'} borderRadius="md">
                <StatItem
                  label="Paid"
                  value={Number(countTransactionData.count_transaction.count_paid_transaction).toLocaleString(
                    'en-US'
                  )}
                  percentage={paidPercentage}
                  color="#3B82F6"
                />
              </Skeleton>
              <Skeleton isLoaded={!loadingCountTransaction} height={loadingCountTransaction ? '100px' : 'auto'} borderRadius="md">
                <StatItem
                  label="Unpaid"
                  value={Number(countTransactionData.count_transaction.count_unpaid_transaction).toLocaleString(
                    'en-US'
                  )}
                  percentage={unpaidPercentage}
                  color="#F59E0B"
                />
              </Skeleton>
              <Skeleton isLoaded={!loadingCountTransaction} height={loadingCountTransaction ? '100px' : 'auto'} borderRadius="md">
                <StatItem
                  label="Failed"
                  value={Number(countTransactionData.count_transaction.count_failed_transaction).toLocaleString(
                    'en-US'
                  )}
                  percentage={failedPercentage}
                  color="#EF4444"
                />
              </Skeleton>
            </Grid>
          </Box>

          {/* Vertical Divider */}
          <Box width="1px" bg="gray.300" alignSelf="stretch" mx={2} />

          {/* Total Transfer Section */}
          <Box>
            <Flex justify="space-between" align="baseline" mb={6}>
              <Skeleton isLoaded={!loadingCountTransfer} height={loadingCountTransfer ? '24px' : 'auto'}>
                <Text fontSize="lg" fontWeight="500" color="gray.600">
                  Total Transfer
                </Text>
              </Skeleton>
              <Skeleton isLoaded={!loadingCountTransfer} borderRadius="md">
                <Box
                  bg="#FDE8EA"
                  px={4}
                  py={0}
                  borderRadius="md"
                  display="flex"
                  alignItems="center"
                >
                  <Text fontSize="3xl" fontWeight="700" color="#DC3545">
                    {totalTransfers.toLocaleString('en-US')}
                  </Text>
                </Box>
              </Skeleton>
            </Flex>

            <Grid templateColumns="repeat(3, 1fr)" gap={4}>
              <Skeleton isLoaded={!loadingCountTransfer} height={loadingCountTransfer ? '100px' : 'auto'} borderRadius="md">
                <StatItem
                  label="Success"
                  value={Number(countTransferData.count_transfer.count_send_money_success).toLocaleString(
                    'en-US'
                  )}
                  percentage={successPercentage}
                  color="#10B981"
                />
              </Skeleton>
              <Skeleton isLoaded={!loadingCountTransfer} height={loadingCountTransfer ? '100px' : 'auto'} borderRadius="md">
                <StatItem
                  label="Process"
                  value={Number(countTransferData.count_transfer.count_send_money_on_process).toLocaleString(
                    'en-US'
                  )}
                  percentage={processPercentage}
                  color="#F59E0B"
                />
              </Skeleton>
              <Skeleton isLoaded={!loadingCountTransfer} height={loadingCountTransfer ? '100px' : 'auto'} borderRadius="md">
                <StatItem
                  label="Failed"
                  value={Number(countTransferData.count_transfer.count_send_money_failed).toLocaleString(
                    'en-US'
                  )}
                  percentage={transferFailedPercentage}
                  color="#EF4444"
                />
              </Skeleton>
            </Grid>
          </Box>
        </Grid>
      </Box>
    </>
  );
};

export default TransactionCard;
