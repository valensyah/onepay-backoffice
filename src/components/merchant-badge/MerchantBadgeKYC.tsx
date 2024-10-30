import { Flex, Image, Text } from "@chakra-ui/react";
import { Merchant, MerchantPaymentMethodStatus, MerchantStatus } from "data-design/src/entity/Merchant.entity";

interface MerchantBadgeProps {
  merchant?: Merchant
}

export function MerchantBadge(props: MerchantBadgeProps) {
  const is_verified = props.merchant?.status === MerchantStatus.VERIFIED;
  const is_verified_pm = props.merchant?.payment_method_status === MerchantPaymentMethodStatus.VERIFIED;

  return (
    <Flex
      gap={'32px'}
      p={'24px 32px'}
      bg={'#FFF'}
      borderRadius={9}
      align={'center'}>
      <Flex
        direction={'column'}
        align={'center'}
        gap={'8px'}>
        <Image
          src={props.merchant?.logo}
          w={'72px'}
          h={'72px'}
          objectFit={'contain'}
          borderRadius={999} />
        <Text
          fontWeight={700}>
          { props.merchant?.merchant_legal_entity_detail[0]?.business_name ?? props.merchant?.merchant_personal_detail[0]?.business_name }
        </Text>
        <Flex gap={'12px'}>
          <Text
            fontWeight={600}
            borderRadius={5}
            p={'3px 7px'}
            fontSize={'.8em'}
            bg={is_verified ? '#E3FFF1' : '#FFF8E5'}
            color={is_verified ? '#06C270' : '#FF8800'}>
            { props.merchant?.status }
          </Text>
          <Text
            fontWeight={600}
            borderRadius={5}
            p={'3px 7px'}
            fontSize={'.8em'}
            bg={is_verified_pm ? '#E3FFF1' : '#FFF8E5'}
            color={is_verified_pm ? '#06C270' : '#FF8800'}>
            { props.merchant?.payment_method_status }
          </Text>
        </Flex>
      </Flex>
      <Flex
        direction={'column'}
        fontSize={'.9em'}
        gap={'16px'}>
        <Flex
          gap={'24px'}
          w={450}>
          <Flex
            direction={'column'}
            flex={1}>
            <Text
              color={'#A6A0A0'}>
              MID
            </Text>
            <Text
              fontWeight={600}>
              #{ props.merchant?.id }
            </Text>
          </Flex>
          <Flex
            direction={'column'}
            flex={1}>
            <Text
              color={'#A6A0A0'}>
              Email
            </Text>
            <Text
              fontWeight={600}>
              { props.merchant?.email }
            </Text>
          </Flex>
        </Flex>
        <Flex
          gap={'24px'}
          w={450}>
          <Flex
            direction={'column'}
            flex={1}>
            <Text
              color={'#A6A0A0'}>
              Type
            </Text>
            <Text
              fontWeight={600}>
              { props.merchant?.business_type }
            </Text>
          </Flex>
          <Flex
            direction={'column'}
            flex={1}>
            <Text
              color={'#A6A0A0'}>
              Approved Date
            </Text>
            <Text
              fontWeight={600}>
              -
            </Text>
          </Flex>
        </Flex>
      </Flex>
    </Flex>
  );
}
