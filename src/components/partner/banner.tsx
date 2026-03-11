import { Flex, Image, Text, SkeletonText, Skeleton } from "@chakra-ui/react";
import { AButton } from "../button/AButton";

interface BannerPartnerProps {
    name?: string;
    merchant_type?: string;
    isLoaded: boolean;
    partner_type?: string;
}
export function BannerPartner(props: BannerPartnerProps) {
    return (
        <Flex 
            px={'24px'} py={'28px'} 
            rounded={'lg'}
            background={'linear-gradient(90deg, #3A7FF2 0%, #64A4FB 68.28%)'}
            bgSize={'cover'}
            position={'relative'}
        >
            <Image 
                src={'/images/ellipse-1.png'} 
                alt={'banner'} 
                position={'absolute'} 
                top={0} 
                right={0} 
                h={'100%'} 
                w={'auto'}
                zIndex={'10'}
                roundedRight={'lg'}
            />
            <Image 
                src={'/images/ellipse-2.png'} 
                alt={'banner'} 
                position={'absolute'} 
                top={0} 
                right={0} 
                h={'100%'} 
                w={'auto'}
                zIndex={'20'}
                roundedRight={'lg'}
            />
                <Flex w={'100%'} zIndex={'30'} justify={'space-between'} align={'center'}>
                    <Flex direction={'column'} gap={'10px'} justify={'center'}>
                        <Skeleton isLoaded={props.isLoaded} w={'60%'} h={!props.isLoaded ? '32px' : 'auto'} rounded={'base'}>
                            <Flex direction={'column'} gap={'0'}>
                                <Text fontSize={'32px'} fontWeight={'medium'} lineHeight={1.2} color={'white'}>Welcome, {props.name || 'John Doe'}</Text>
                                <Text fontSize={'20px'} fontWeight={'semibold'} color={'white'}>{ props.partner_type || 'Aggregator' }</Text>
                            </Flex>
                        </Skeleton>
                        <SkeletonText isLoaded={props.isLoaded} h={!props.isLoaded ? 'full' : 'auto'} rounded={'base'}>
                            <Text fontSize={'18px'} color={'white'}>Register a new merchant referred by a Partner to join the Onepay Payment Gateway system.</Text>
                        </SkeletonText>
                    </Flex>
                    <Skeleton isLoaded={props.isLoaded} w={'20%'} h={!props.isLoaded ? '32px' : 'auto'} rounded={'base'}>
                        <AButton bg={'#FFFF'} rounded={'full'} p={'16px 24px'} fontSize={'14px'} color={'#2394E5'}>
                            Create Merchant
                        </AButton>
                    </Skeleton>
                </Flex>
        </Flex>
    )
}