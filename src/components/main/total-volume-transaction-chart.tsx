import React from 'react';
import {
    Box,
    Text,
} from '@chakra-ui/react';
import {
    AreaChart,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    Legend,
    Area,
} from 'recharts';
import { DashboardData } from './interface';
import moment from 'moment';

interface Props {
    data: DashboardData.SummaryDashboard;
    filterDate: {
        startDate: string;
        endDate: string;
    };
}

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
                        {pld.name}: {pld.value.toLocaleString('id-ID', {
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

const TotalVolumeTransactionChart = ({ data, filterDate }: Props) => {
    const chartData = data.dailyTrxResults
        .sort((a, b) => moment(a.date).valueOf() - moment(b.date).valueOf())
        .map(item => ({
            date: moment(item.date).valueOf(),
            value_cash_in: Number(item.value_cash_in) || 0,
            value_cash_out: Number(item.value_cash_out) || 0,
        }));

    return (
        <Box bg="white" p={6} borderRadius="xl" shadow="lg" boxShadow="lg">
            <Text fontSize="xl" fontWeight="500" color="gray.700" mb={1}>
                Total Volume Transaction
            </Text>
            <Text fontSize="sm" color="gray.500" mb={4}>
                {filterDate.startDate} - {filterDate.endDate}
            </Text>

            <Box height="400px">
                <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={chartData}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} />
                        <Legend
                            align="center"
                            verticalAlign="top"
                            iconType="circle"
                            iconSize={10}
                            wrapperStyle={{ paddingBottom: '20px' }}
                            formatter={(value, entry) => {
                                return <span style={{ fontSize: '10px', fontWeight: '500', color: 'black' }}>{value}</span>;
                            }}
                        />
                        <XAxis
                            dataKey="date"
                            type="number"
                            domain={['dataMin', 'dataMax']}
                            tickFormatter={(timestamp) => {
                                return moment(timestamp).format('DD MMM');
                            }}
                            axisLine={false}
                            tickLine={false}
                            padding={{ left: 20, right: 20 }}
                            ticks={chartData.map(item => item.date)}
                            angle={-25}
                        />
                        <YAxis
                            axisLine={false}
                            tickLine={false}
                            tickFormatter={(value) => {
                                return new Intl.NumberFormat('id-ID', {
                                    style: 'currency',
                                    currency: 'IDR',
                                    minimumFractionDigits: 0,
                                    maximumFractionDigits: 0
                                }).format(value);
                            }}
                            domain={[0, 'auto']}
                            width={60}
                        />
                        <Tooltip content={<CustomTooltip />} />
                        <defs>
                            <linearGradient id="colorCashIn" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#0085E4" stopOpacity={1} />
                                <stop offset="95%" stopColor="#0085E4" stopOpacity={0} />
                            </linearGradient>
                            <linearGradient id="colorCashOut" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#E53E3E" stopOpacity={0.8} />
                                <stop offset="95%" stopColor="#E53E3E" stopOpacity={0} />
                            </linearGradient>
                        </defs>
                        <Area
                            type="linear"
                            dataKey="value_cash_in"
                            stroke="#0085E4"
                            strokeWidth={2}
                            dot={{ r: 4 }}
                            activeDot={{ r: 6 }}
                            name="Cash In"
                            fill="url(#colorCashIn)"
                        />
                        <Area
                            type="linear"
                            dataKey="value_cash_out"
                            stroke="#E53E3E"
                            fill="url(#colorCashOut)"
                            strokeWidth={2}
                            dot={{ r: 4 }}
                            activeDot={{ r: 6 }}
                            name="Cash Out"
                        />
                    </AreaChart>
                </ResponsiveContainer>
            </Box>
        </Box>
    );
};

export default TotalVolumeTransactionChart;
