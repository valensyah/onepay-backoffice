import { Flex, Text, Card, Link, Skeleton } from "@chakra-ui/react";
import { AButton } from "../button/AButton";

interface BasicMerchantProps {
    data: any;
}
export function BasicMerchant(props: BasicMerchantProps) {
    return (
        <Card w={'full'} minH={'340px'}>
            <Flex p={'24px'} justify={'space-between'}>
                <Skeleton isLoaded={props.data} w={!props.data ? '40%' : 'auto'} h={!props.data ? '18px' : 'auto'} rounded={'md'}>
                    <Flex>
                        <Text fontSize={'16px'} color={'#555770'} fontWeight={'bold'}>Basic Merchant</Text>
                        <Text fontWeight={'normal'}>({props.data && props.data.length > 0 ? props.data.length : 0})</Text>
                    </Flex>
                </Skeleton>
                <Skeleton isLoaded={props.data} w={!props.data ? '25%' : 'auto'} h={!props.data ? '18px' : 'auto'} rounded={'md'}>
                    <Link fontSize={'16px'} color={'#2394E5'} fontWeight={'bold'}>View All Merchant</Link>
                </Skeleton>
            </Flex>
            <Flex direction={'column'} gap={'16px'} w={'full'}>
                <Skeleton isLoaded={props.data} w={'full'} h={!props.data ? '40px' : 'auto'} rounded={'md'}>
                    {
                        props.data && props.data.length > 0 ? props.data?.map((item: any, i: number) => {
                            return <Flex justify={'space-between'} align={'center'} borderBottom={'1px'} borderColor={'#D9DBE9'} py={'8px'} px={'24px'}>
                                <Flex direction={'column'} gap={'0px'}>
                                    <Text fontSize={'14px'} fontWeight={'medium'} color={'#28293D'}>{item.name}</Text>
                                    <Text fontSize={'14px'} color={'#28293D'}>{item.email}</Text>
                                </Flex>
                                <AButton onClick={() => {window.location.href = `/main/merchant-partner/${item.id}`}} bg={'#2394E5'} color={'white'} rounded={'full'} fontSize={'14px'}>Upgrade Merchant</AButton>
                                {/* <Link href="/main/merchant-partner/upgrade" _hover={{ border: '0px' }} bg={'#FFFF'} w={'fit'} rounded={'full'} p={'16px 24px'} fontSize={'14px'} color={'#2394E5'}>
                                    Upgrade Merchant
                                </Link> */}
                            </Flex>
                        }) : props.data === null || props.data.length === 0 && <Flex w={'full'} h={'250px'} justify={'center'} align={'center'}>
                            <Text fontSize={'20px'} color={'#7E8587'}>No merchants have been registered yet</Text>
                        </Flex>
                        // props.data && props.data.length > 0 ?  : props.data === null ? <Flex h={'full'} justify={'center'} align={'center'}>
                        //     <Text fontSize={'20px'} color={'#7E8587'}>No merchants have been registered yet</Text>
                        // </Flex> : <SkeletonText />  
                    }
                </Skeleton>
                {/* <Flex justify={'space-between'} align={'center'} borderBottom={'1px'} borderColor={'#D9DBE9'} py={'8px'} px={'24px'}>
                    <Flex direction={'column'} gap={'0px'}>
                        <Text fontSize={'14px'} fontWeight={'medium'} color={'#28293D'}>PT. Hard Rock Cafe</Text>
                        <Text fontSize={'14px'} color={'#28293D'}>hardrock.cage@gmail.com</Text>
                    </Flex>
                    <AButton bg={'#2394E5'} color={'white'} rounded={'full'} fontSize={'14px'}>Upgrade Merchant</AButton>
                </Flex>
                <Flex justify={'space-between'} align={'center'} borderBottom={'1px'} borderColor={'#D9DBE9'} py={'8px'} px={'24px'}>
                    <Flex direction={'column'} gap={'0px'}>
                        <Text fontSize={'14px'} fontWeight={'medium'} color={'#28293D'}>CV. Makmur Jaya</Text>
                        <Text fontSize={'14px'} color={'#28293D'}>kirimuangindonesia@gmail.com</Text>
                    </Flex>
                    <AButton bg={'#2394E5'} color={'white'} rounded={'full'} fontSize={'14px'}>Upgrade Merchant</AButton>
                </Flex> */}
            </Flex>
        </Card>
    )
}