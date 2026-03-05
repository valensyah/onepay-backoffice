import { Flex, Box, Text } from "@chakra-ui/react";
import { BannerPartner } from "@/components/partner/banner";
import { MerchantStats } from "@/components/partner/merchant-stats";
import { TotalMerchant } from "@/components/partner/total-merchant";
import { BasicMerchant } from "@/components/partner/basic-merchant";

export default function () {
    return (
        <Flex direction={'row'}>
            <Box w={'20%'} h={'100vh'} bg={'#FFFF'}></Box>
            <Flex direction={'column'} gap={'16px'} w={'100%'} px={'66px'} py={'52px'}>
                <Text fontSize={'32px'} fontWeight={'extrabold'} color={'#555770'}>Dashboard</Text>
                <BannerPartner merchant_type="Aggregator" />
                <MerchantStats merchant_type="Aggregator" />
                <Flex gap={'16px'} w={'full'} flexWrap={'nowrap'}>
                    <TotalMerchant merchant_type="Aggregator" total_merchant={100} basic={50} verified={30} inactive={20} />
                    <BasicMerchant total={10} />
                </Flex>
            </Flex>
        </Flex>
    )
}