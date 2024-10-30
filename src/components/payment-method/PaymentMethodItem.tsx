import { Flex, Image, Text } from "@chakra-ui/react";
import { FeeType } from "data-design/src/entity/fee-type.enum";
import { PaymentResourceAccess } from "data-design/src/entity/PaymentResourceAccess.entity";
import { currencyFormatter, numberFormatter } from "../input-number";

interface PaymentMethodItemProps {
  data: PaymentResourceAccess
  merchant_base_url?: string
}

export function PaymentMethodItem(props: PaymentMethodItemProps) {
  return (
    <Flex
      align={'center'}
      bg={'#FFF'}
      p={'8px 17px'}
      border={'solid 1px #EEE'}>
      <Flex
        flex={3}
        gap={'12px'}
        align={'center'}>
        <Image
          w={'50px'}
          h={'30px'}
          objectFit={'contain'}
          src={`${props.merchant_base_url}/logos/${props.data.available_payment_method.logo}`} />
        <Text>
          { props.data.available_payment_method.name }
        </Text>
      </Flex>
      <Flex
        flex={1}
        direction={'column'}>
        <Text
          color={'#7A7575'}
          fontSize={'.8em'}>
          Custom Fee (AMOUNT)
        </Text>
        <Text
          fontSize={'.95em'}>
          { props.data.fee_type === FeeType.AMOUNT ? currencyFormatter.format(props.data.fee) : numberFormatter.format(props.data.fee) }
        </Text>
      </Flex>
      <Flex
        flex={1}
        direction={'column'}>
        <Text
          color={'#7A7575'}
          fontSize={'.8em'}>
          Default Fee (AMOUNT)
        </Text>
        <Text
          fontSize={'.95em'}>
          { props.data.available_payment_method.fee_type === FeeType.AMOUNT ? currencyFormatter.format(props.data.available_payment_method.fee) : numberFormatter.format(props.data.available_payment_method.fee) }
        </Text>
      </Flex>
      <Flex
        flex={1}
        direction={'column'}>
        <Text
          color={'#7A7575'}
          fontSize={'.8em'}>
          Custom Additional Fee (%)
        </Text>
        <Text
          fontSize={'.95em'}>
          {parseFloat(String(props.data.aditional_fee)).toFixed(2) + '%'}
        </Text>
      </Flex>
      <Flex
        flex={1}
        direction={'column'}>
        <Text
          color={'#7A7575'}
          fontSize={'.8em'}>
          Default Additional Fee (%)
        </Text>
        <Text
          fontSize={'.95em'}>
          {parseFloat(String(props.data.available_payment_method.aditional_fee)).toFixed(2) + '%'}
        </Text>
      </Flex>
      <Flex
        flex={2}
        direction={'column'}>
        <Text
          color={'#7A7575'}
          fontSize={'.8em'}>
          Status
        </Text>
        <Flex>
          <Text
            bg={props.data.active ? '#E3FFF1' : '#FFF8E5'}
            p={'4px 8px'}
            color={props.data.active ? '#06C270' : '#FF8800'}
            fontSize={'.75em'}
            borderRadius={4}>
            { props.data.active ? 'Approved' : 'Waiting for approval'}
          </Text>
        </Flex>
      </Flex>
    </Flex>
  );
}
