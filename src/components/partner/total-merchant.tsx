import { Flex, Grid, Image, Text, Card, Divider, Skeleton } from "@chakra-ui/react";

interface TotalMerchantProps {
    data: any;
    partner_type?: string;
}
export function TotalMerchant(props: TotalMerchantProps) {
    return (
        <Card p={'16px 20px'} minW={'266px'} minH={'340px'}>
            <Flex direction={'column'} gap={'20px'}>
                <Skeleton isLoaded={props.data} h={!props.data ? '18px' : 'auto'} w={'full'}>
                    <Flex justify={'start'} align={'center'} w={'100%'}>
                        <Image src="/icons/icon-list-merchant.svg" alt="merchant aggregator count" />
                        <Text fontSize={'18px'} fontWeight={'medium'} color={'#555770'}>Merchant {props.partner_type?.replace('_', ' ')}</Text>
                    </Flex>
                </Skeleton>
                <Skeleton isLoaded={props.data} h={!props.data ? '18px' : 'auto'} w={'full'}>
                    <Flex justify={'space-between'} align={'start'} borderBottom={'1px'} borderColor={'#D9DBE9'}>
                        <Text fontSize={'15px'} fontWeight={'medium'} color={'#2394E5'}>Total Merchant</Text>
                        <Text fontSize={'22px'} fontWeight={'semibold'} color={'#2394E5'}>{props.data?.total || 0}</Text>
                    </Flex>
                </Skeleton>
                <Skeleton isLoaded={props.data} h={!props.data ? '18px' : 'auto'} w={'full'}>
                    <Flex justify={'space-between'} align={'center'}>
                        <Text fontSize={'15px'} color={'#7E8587'}>Basic</Text>
                        <Text fontSize={'22px'} fontWeight={'semibold'} color={'#555770'}>{props.data?.basic || 0}</Text>
                    </Flex>
                </Skeleton>
                <Skeleton isLoaded={props.data} h={!props.data ? '18px' : 'auto'} w={'full'}>
                    <Flex justify={'space-between'} align={'center'}>
                        <Text fontSize={'15px'} color={'#7E8587'}>Waiting Approval</Text>
                        <Text fontSize={'22px'} fontWeight={'semibold'} color={'#555770'}>{props.data?.waiting_for_approval || 0}</Text>
                    </Flex>
                </Skeleton>
                <Skeleton isLoaded={props.data} h={!props.data ? '18px' : 'auto'} w={'full'}>
                    <Flex justify={'space-between'} align={'center'}>
                        <Text fontSize={'15px'} color={'#7E8587'}>Verified</Text>
                        <Text fontSize={'22px'} fontWeight={'semibold'} color={'#555770'}>{props.data?.verified || 0}</Text>
                    </Flex>
                </Skeleton>
                <Skeleton isLoaded={props.data} h={!props.data ? '18px' : 'auto'} w={'full'}>
                    <Flex justify={'space-between'} align={'center'}>
                        <Text fontSize={'15px'} color={'#7E8587'}>Inactive</Text>
                        <Text fontSize={'22px'} fontWeight={'semibold'} color={'#555770'}>{props.data?.inactive || 0}</Text>
                    </Flex>
                </Skeleton>
            </Flex>
        </Card>
    )
}