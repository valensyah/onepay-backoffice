import { Flex, Grid, Image, Text, Card, SkeletonText } from "@chakra-ui/react";
import { currencyFormatter } from "../input-number";

interface MerchantStatsProps {
    period?: string | Date;
    amount?: number;
    merchant_type?: string;
    data: any
}
export function MerchantStats(props: MerchantStatsProps) {
    return (
        <Card p={'16px 20px'}>
            <Flex direction={'column'} gap={'20px'}>
                <Flex gap={'12px'} align={'center'}>
                    <Image src={'/icons/icon-statistic.svg'} alt={'icon'} />
                    <Text fontSize={'18px'} fontWeight={'medium'} color={'#555770'}>Profit {props.merchant_type}</Text>
                </Flex>
                <Grid templateColumns={'repeat(4, 1fr)'} gap={'20px'}>
                    {
                        props.data?.map((item: any, i: number) => {
                            return !item ? (
                                <Card p={'12px 16px'} bg={ i === 0 ? '#F5F4F5' : "#FFFF"}>
                                    <SkeletonText />
                                </Card>
                            ) : (
                                <Card p={'12px 16px'} bg={ i === 0 ? '#F5F4F5' : "#FFFF"}>
                                    <Text fontSize={'16px'} color={'#2394E5'}>{ item.month_name }</Text>
                                    <Text fontSize={'20px'} fontWeight={'semibold'} color={'#2394E5'}>{ currencyFormatter.format(item.profit_AGGREGATOR) }</Text>
                                </Card>
                            )
                        })
                    }
                    {/* <Card p={'12px 16px'} bg={'#FFFF'}>
                        <Text fontSize={'14px'} fontWeight={'medium'} color={'#2394E5'}>February 2026</Text>
                        <Text fontSize={'20px'} fontWeight={'semibold'} color={'#2394E5'}>{ currencyFormatter.format(30000000) }</Text>
                    </Card>
                    <Card p={'12px 16px'} bg={'#FFFF'}>
                        <Text fontSize={'14px'} fontWeight={'medium'} color={'#2394E5'}>January 2026</Text>
                        <Text fontSize={'20px'} fontWeight={'semibold'} color={'#2394E5'}>{ currencyFormatter.format(30000000) }</Text>
                    </Card>
                    <Card p={'12px 16px'} bg={'#FFFF'}>
                        <Text fontSize={'14px'} fontWeight={'medium'} color={'#2394E5'}>December 2025</Text>
                        <Text fontSize={'20px'} fontWeight={'semibold'} color={'#2394E5'}>{ currencyFormatter.format(30000000) }</Text>
                    </Card> */}
                </Grid>
            </Flex>
        </Card>
    )
}