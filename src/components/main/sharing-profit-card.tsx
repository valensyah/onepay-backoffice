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
    bgColor
}: {
    title: string;
    amount: string;
    bgColor: string;
}) => (
    <Box
        bg={bgColor}
        p={4}
        borderRadius="lg"
        minHeight="80px"
        display="flex"
        flexDirection="column"
        justifyContent="center"
    >
        <Text color="white" fontSize="sm" mb={1} fontWeight="400">
            {title}
        </Text>
        <Text color="white" fontSize="lg" fontWeight="700">
            {amount}
        </Text>
    </Box>
);

const SharingProfitCard = ({ filterDate }: SharingProfitCardProps) => {
    // Dummy data for sharing profit
    const profitData = [
        { title: "Onepay", amount: "IDR 120.000.000", bgColor: "#3182CE" },
        { title: "Aggregator", amount: "IDR 120.000.000", bgColor: "#805AD5" },
        { title: "Third party", amount: "IDR 120.000.000", bgColor: "#38A169" },
        { title: "Team", amount: "IDR 120.000.000", bgColor: "#D69E2E" },
        { title: "Partner", amount: "IDR 120.000.000", bgColor: "#E53E3E" },
    ];

    return (
        <Box
            bg="white"
            p={6}
            borderRadius="xl"
            shadow="lg"
            boxShadow="lg"
        >
            <Flex direction="row" alignItems="center" gap={2} mb={4}>
                <Text fontSize="xl" fontWeight="500" color="gray.700">
                    Sharing Profit
                </Text>
                <Text fontSize="sm" color="gray.500">
                    {filterDate.startDate} - {filterDate.endDate}
                </Text>
            </Flex>

            <Text fontSize="sm" color="gray.500" mb={4}>
                Sharing of profit according to a sharing calculation and agreed on at all channels
            </Text>

            <Grid templateColumns="repeat(5, 1fr)" gap={4}>
                {profitData.map((item, index) => (
                    <ProfitItem
                        key={index}
                        title={item.title}
                        amount={item.amount}
                        bgColor={item.bgColor}
                    />
                ))}
            </Grid>
        </Box>
    );
};

export default SharingProfitCard;
