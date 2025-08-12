import React from 'react';
import {
    Box,
    Grid,
    Text,
    VStack,
    Flex,
} from '@chakra-ui/react';
import { DashboardData } from './interface';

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
        <Flex
            justify="space-between"
            align="center"
            mb={4}
            direction="row"
            wrap="nowrap"
        >
            <Text fontSize="xl" fontWeight="500" color="gray.700">
                {title}
            </Text>
            <Text fontSize="sm" color="gray.500">
                {date}
            </Text>
        </Flex>
        <VStack spacing={3} align="stretch">
            {children}
        </VStack>
    </Box>
);

const TotalCashflowCard = ({ data, filterDate }: Props) => {
    return (
        <Box bg="white" p={6} borderRadius="xl" shadow="lg" boxShadow="lg">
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
    );
};

export default TotalCashflowCard;
