import { Flex, Image, Text } from "@chakra-ui/react";
import { Merchant } from "data-design/src/entity/Merchant.entity";

interface LatestVerifiedMerchantItemProps {
  data: Merchant
}

export function LatestVerifiedMerchantItem(props: LatestVerifiedMerchantItemProps) {
  return (
    <Flex
      align={'center'}
      gap={'12px'}>
      <Image
        w={'38px'}
        h={'38px'}
        borderRadius={999}
        src={props.data.logo ?? ''}
        fallbackSrc='/default_merchant_logo.png'
        objectFit={'cover'} />
      <Text
        fontSize={'.9em'}
        fontWeight={600}>
        { props.data.name }
      </Text>
    </Flex>
  );
}
