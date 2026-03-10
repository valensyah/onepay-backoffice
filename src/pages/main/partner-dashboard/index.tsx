import { Flex, Box, Text } from "@chakra-ui/react";
import { BannerPartner } from "@/components/partner/banner";
import { MerchantStats } from "@/components/partner/merchant-stats";
import { TotalMerchant } from "@/components/partner/total-merchant";
import { BasicMerchant } from "@/components/partner/basic-merchant";
import { useState, useEffect } from "react";
import axios from "axios";
import { useToast } from "@chakra-ui/react";
import { defaultErrorToastProps } from "@/util";
import moment from "moment";
import { SkeletonText } from "@chakra-ui/react";

export default function () {
    const [merchant_basic, setMerchantBasic] = useState<any>(null);
    const [merchant_profit, setMerchantProfit] = useState<any[]>(new Array(4).fill(null));
    const [merchant_summary, setMerchantSummary] = useState<any>(null);
    const [isLoaded, setIsLoaded] = useState<boolean>(false);
    const toast = useToast();

    const getMerchantBasic = async () => {
        try {
            const MerchantBasic = (await axios.get('/merchant-partner-basic')).data;
            setMerchantBasic(MerchantBasic);
        } catch (error: any) {
            toast({
                description: error.response?.data || 'Failed to load response details',
                ...defaultErrorToastProps
            })
        } finally {
            setIsLoaded(true);
        }
    }
    
    const getMerchantProfit = async () => {
        try {
            for (let i = 1; i < 5; i++) {
                const MerchantProfit = (await axios.get('/merchant-partner-profit', {
                    params: {
                        start_date: moment().subtract(i, 'months').startOf("month").toDate(),
                        end_date: moment().subtract(i, 'months').endOf("month").toDate()
                    }
                })).data;
                setMerchantProfit(prev => {
                    const updated = [...prev];
                    updated[i - 1] = MerchantProfit;
                    return updated;
                });
            }
        } catch (error: any) {
            toast({
                description: error.response?.data || 'Failed to load response details',
                ...defaultErrorToastProps
            })
        }
    }
    
    const getMerchantSummary = async () => {
        try {
            const MerchantSummary = (await axios.get('/merchant-partner-summary')).data;
            setMerchantSummary(MerchantSummary);
        } catch (error: any) {
            toast({
                description: error.response?.data || 'Failed to load response details',
                ...defaultErrorToastProps
            })
        }
    }

    useEffect(() => {
        getMerchantBasic();
        getMerchantProfit();
        getMerchantSummary();
    }, [])

    return (
        <Flex direction={'row'} w={'full'}>
            <Flex direction={'column'} gap={'16px'} w={'100%'} px={'66px'} py={'52px'}>
                <Text fontSize={'32px'} fontWeight={'extrabold'} color={'#555770'}>Dashboard</Text>
                <BannerPartner isLoaded={isLoaded} merchant_type="Aggregator" />
                <MerchantStats data={merchant_profit} merchant_type="Aggregator" />
                <Flex gap={'16px'} w={'full'} flexWrap={'nowrap'}>
                    <TotalMerchant merchant_type="Aggregator" data={merchant_summary} />
                    <BasicMerchant data={merchant_basic} />
                </Flex>
            </Flex>
        </Flex>
    )
}