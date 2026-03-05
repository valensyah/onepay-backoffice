import { Flex, Grid, Image, Text, Card, Divider } from "@chakra-ui/react";

interface TotalMerchantProps {
    total_merchant?: number;
    basic?: number;
    verified?: number;
    inactive?: number;
    merchant_type?: string;
}
export function TotalMerchant(props: TotalMerchantProps) {
    return (
        <Card p={'16px 20px'} minW={'266px'} minH={'340px'}>
            <Flex direction={'column'} gap={'20px'}>
                <Flex justify={'start'} align={'center'} py={'10px'} w={'100%'}>
                    <Image src="/icons/icon-list-merchant.svg" alt="merchant aggregator count" />
                    <Text fontSize={'18px'} fontWeight={'medium'} color={'#555770'}>Merchant {props.merchant_type}</Text>
                </Flex>
                <Flex justify={'space-between'} align={'start'} borderBottom={'1px'} borderColor={'#D9DBE9'}>
                    <Text fontSize={'15px'} fontWeight={'medium'} color={'#2394E5'}>Total Merchant</Text>
                    <Text fontSize={'22px'} fontWeight={'semibold'} color={'#2394E5'}>{ props.total_merchant ?? 0 }</Text>
                </Flex>
                <Flex justify={'space-between'} align={'center'}>
                    <Text fontSize={'15px'} color={'#7E8587'}>Basic</Text>
                    <Text fontSize={'22px'} fontWeight={'semibold'} color={'#555770'}>{ props.basic ?? 0 }</Text>
                </Flex>
                <Flex justify={'space-between'} align={'center'}>
                    <Text fontSize={'15px'} color={'#7E8587'}>Verified</Text>
                    <Text fontSize={'22px'} fontWeight={'semibold'} color={'#555770'}>{ props.verified ?? 0 }</Text>
                </Flex>
                <Flex justify={'space-between'} align={'center'}>
                    <Text fontSize={'15px'} color={'#7E8587'}>Inactive</Text>
                    <Text fontSize={'22px'} fontWeight={'semibold'} color={'#555770'}>{ props.inactive ?? 0 }</Text>
                </Flex>
            </Flex>
        </Card>
    )
}