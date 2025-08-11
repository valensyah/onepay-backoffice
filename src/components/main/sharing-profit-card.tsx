import React, { useEffect, useState } from 'react';
import {
    Box,
    Text,
    Flex,
    useToast,
    Spinner,
} from '@chakra-ui/react';
import axios from 'axios';
import moment from 'moment';
import { defaultErrorToastProps } from '@/util';

type SharingProfitCardProps = {
    filterDate: {
        startDate: string;
        endDate: string;
    };
};

type ProfitData = {
    profit_company: number;
    profit_partner: number;
    profit_third_party: number;
    profit_aggregator: number;
    profit_team: number;
    cashback_third_party: number;
    cash_in: number;
    cash_out: number;
    total_profit: number;
};

type ProfitItemProps = {
    title: string;
    amount: string;
    isFirst?: boolean;
};

const ProfitItem = ({ title, amount, isFirst }: ProfitItemProps) => {
    const borderRadiusProps: {
        borderTopLeftRadius?: string;
        borderBottomLeftRadius?: string;
        borderTopRightRadius?: string;
        borderBottomRightRadius?: string;
    } = {};
    if (title === "Aggregator") {
        borderRadiusProps.borderTopLeftRadius = "lg";
        borderRadiusProps.borderBottomLeftRadius = "lg";
    }
    if (title === "Partner") {
        borderRadiusProps.borderTopRightRadius = "lg";
        borderRadiusProps.borderBottomRightRadius = "lg";
    }
    return (
        <Box
            flex={1}
            display="flex"
            flexDirection="column"
            justifyContent="center"
            p={isFirst ? 0 : 2}
            bg={isFirst ? "transparent" : "gray.100"}
            {...borderRadiusProps}
        >
            <Text
                color={isFirst ? "#0066CC" : "black"}
                fontSize="sm"
                mb={1}
                fontWeight="600"
                bg={isFirst ? "#c5e4f2ff" : "transparent"}
                px={isFirst ? 3 : 0}
                py={isFirst ? 1 : 0}
                borderRadius={isFirst ? "md" : "none"}
                display="inline-block"
                width="fit-content"
            >
                {title}
            </Text>
            <Text
                color={isFirst ? "gray.700" : "gray.700"}
                fontSize="lg"
                fontWeight="700"
            >
                {amount}
            </Text>
        </Box>
    );
};

const formatCurrency = (amount: number): string => {
    return `IDR ${amount.toLocaleString('id-ID') || 0}`;
};

const SharingProfitCard = ({ filterDate }: SharingProfitCardProps) => {
    const [loading, setLoading] = useState<boolean>(false);
    const [profitData, setProfitData] = useState<ProfitData | null>(null);
    const toast = useToast();

    useEffect(() => {
        const fetchProfitData = async () => {
            setLoading(true);
            try {
                const response = await axios.get('/profit-total', {
                    params: {
                        start_date: filterDate.startDate,
                        end_date: filterDate.endDate
                    }
                });
                setProfitData(response.data);
            } catch (err: any) {
                toast({
                    ...defaultErrorToastProps,
                    description: err.response?.data?.toString() || 'Failed to fetch profit data'
                });
            } finally {
                setLoading(false);
            }
        };
        fetchProfitData();
    }, [filterDate, toast]);

    const displayData = profitData ? [
        { title: "Onepay", amount: formatCurrency(profitData.profit_company) },
        { title: "Aggregator", amount: formatCurrency(profitData.profit_aggregator) },
        { title: "Third party • Biller", amount: formatCurrency(profitData.profit_third_party) },
        { title: "Team", amount: formatCurrency(profitData.profit_team) },
        { title: "Partner", amount: formatCurrency(profitData.profit_partner) },
    ] : [];

    return (
        <Box
            bg="white"
            p={6}
            borderRadius="xl"
            shadow="lg"
            boxShadow="lg"
        >
            <Flex direction="row" alignItems="center" gap={2} mb={0}>
                <Text fontSize="xl" fontWeight="500" color="gray.700">
                    Sharing Profit
                </Text>
                <Text fontSize="sm" color="gray.500">
                    {moment(filterDate.startDate).format('DD MMM YYYY')} - {moment(filterDate.endDate).format('DD MMM YYYY')}
                </Text>
            </Flex>
            <Text fontSize="sm" color="gray.500" mb={6}>
                Sharing Profit is the remaining income after margin calculation and deduction of all expenses.
            </Text>
            {loading ? (
                <Flex justify="center" align="center" h="120px">
                    <Spinner size="lg" />
                </Flex>
            ) : (
                <Flex direction="row" gap={0}>
                    {displayData.map((item, index) => (
                        <ProfitItem
                            key={index}
                            title={item.title}
                            amount={item.amount}
                            isFirst={index === 0}
                        />
                    ))}
                </Flex>
            )}
        </Box>
    );
};

export default SharingProfitCard;
