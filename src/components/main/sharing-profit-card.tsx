import React from 'react';
import {
    Box,
    Grid,
    Text,
    Flex,
} from '@chakra-ui/react';

interface SharingProfitCardProps {
    filterDate: {
        startDate: string;
        endDate: string;
    };
}

const ProfitItem = ({
    title,
    amount,
    isFirst
}: {
    title: string;
    amount: string;
    isFirst?: boolean;
}) => (
    <Box
        flex={1}
        display="flex"
        flexDirection="column"
        justifyContent="center"
        p={4}
    >
        <Text
            color={isFirst ? "#0066CC" : "gray.600"}
            fontSize="sm"
            mb={1}
            fontWeight={isFirst ? "600" : "400"}
        >
            {title}
        </Text>
        <Text
            color={isFirst ? "#0066CC" : "gray.700"}
            fontSize="lg"
            fontWeight="700"
        >
            {amount}
        </Text>
    </Box>
);

const SharingProfitCard = ({ filterDate }: SharingProfitCardProps) => {
    // Dummy data for sharing profit matching the design
    const profitData = [
        { title: "Onepay", amount: "IDR 120.000.000" },
        { title: "Aggregator", amount: "IDR 120.000.000" },
        { title: "Third party • Biller", amount: "IDR 120.000.000" },
        { title: "Team", amount: "IDR 120.000.000" },
        { title: "Partner", amount: "IDR 120.000.000" },
    ];

    return (
        <Box
            bg="#F7F8FA"
            p={6}
            borderRadius="xl"
            shadow="lg"
            boxShadow="lg"
        >
            <Flex direction="row" alignItems="center" gap={2} mb={2}>
                <Text fontSize="xl" fontWeight="500" color="gray.700">
                    Sharing Profit
                </Text>
                <Text fontSize="sm" color="gray.500">
                    {filterDate.startDate} - {filterDate.endDate}
                </Text>
            </Flex>

            <Text fontSize="sm" color="gray.500" mb={6}>
                Sharing Profit is the remaining income after margin calculation and deduction of all expenses.
            </Text>

            <Flex direction="row" gap={0}>
                {profitData.map((item, index) => (
                    <ProfitItem
                        key={index}
                        title={item.title}
                        amount={item.amount}
                        isFirst={index === 0}
                    />
                ))}
            </Flex>
        </Box>
    );
};

export default SharingProfitCard;
