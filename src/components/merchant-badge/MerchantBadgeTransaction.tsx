import { Flex, Image, Text } from "@chakra-ui/react";
import { Merchant, MerchantStatus } from "data-design/src/entity/Merchant.entity";

interface MerchantBadgeTransactionProps {
  merchant?: Merchant
}

export function MerchantBadgeTransaction(props: MerchantBadgeTransactionProps) {
  const is_verified = props.merchant?.status === MerchantStatus.VERIFIED;

  return (
    <Flex
      gap={'18px'}
      p={'24px 32px'}
      bg={'#FCFCFC'}
      borderRadius={9}
      align={'center'}>
      <Image
        src={props.merchant?.logo}
        w={'72px'}
        h={'72px'}
        objectFit={'contain'}
        borderRadius={999} />
      <Flex
        direction={'column'}>
        <Flex
          align={'center'}
          gap={'12px'}>
          <Text
            fontWeight={700}
            fontSize={'1.5em'}>
            { props.merchant?.merchant_legal_entity_detail[0]?.business_name ?? props.merchant?.merchant_personal_detail[0]?.business_name }
          </Text>
          <Text
            fontWeight={600}
            borderRadius={5}
            p={'3px 7px'}
            fontSize={'.8em'}
            bg={is_verified ? '#E3FFF1' : '#FFF8E5'}
            color={is_verified ? '#06C270' : '#FF8800'}>
            { props.merchant?.status }
          </Text>
        </Flex>
        <Text
          fontWeight={500}
          fontSize={'.9em'}>
          { props.merchant?.email }
        </Text>
      </Flex>
    </Flex>
  );
}
