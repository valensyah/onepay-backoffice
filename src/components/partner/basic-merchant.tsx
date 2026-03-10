import { Flex, Text, Card, Link, SkeletonText } from "@chakra-ui/react";
import { AButton } from "../button/AButton";

interface BasicMerchantProps {
    data: any;
}
export function BasicMerchant(props: BasicMerchantProps) {
    return (
        <Card w={'full'} minH={'340px'}>
            <Flex p={'24px'} justify={'space-between'}>
                <Flex>
                    <Text fontSize={'16px'} color={'#555770'} fontWeight={'bold'}>Basic Merchant</Text>
                    <Text fontWeight={'normal'}>({props.data && props.data.length > 0 ? props.data.length : 0})</Text>
                </Flex>
                <Link fontSize={'16px'} color={'#2394E5'} fontWeight={'bold'}>View All Merchant</Link>
            </Flex>
            <Flex direction={'column'} gap={'16px'} w={'full'}>
                {
                    props.data && props.data.length > 0 ? props.data?.map((item: any, i: number) => {
                        return <Flex justify={'space-between'} align={'center'} borderBottom={'1px'} borderColor={'#D9DBE9'} py={'8px'} px={'24px'}>
                            <Flex direction={'column'} gap={'0px'}>
                                <Text fontSize={'14px'} fontWeight={'medium'} color={'#28293D'}>{item.name}</Text>
                                <Text fontSize={'14px'} color={'#28293D'}>{item.email}</Text>
                            </Flex>
                            <AButton bg={'#2394E5'} color={'white'} rounded={'full'} fontSize={'14px'}>Upgrade Merchant</AButton>
                        </Flex>
                    }) : props.data === null ? <Flex h={'full'} justify={'center'} align={'center'}>
                        <Text fontSize={'20px'} color={'#7E8587'}>No merchants have been registered yet</Text>
                    </Flex> : <SkeletonText />  
                }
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