import { Flex, Text } from "@chakra-ui/react";
import { Merchant } from "data-design/src/entity/Merchant.entity";
import { PaymentResourceAccess } from "data-design/src/entity/PaymentResourceAccess.entity";
import { PaymentMethodItem } from "./PaymentMethodItem";
import { PaymentMethodItemEdit } from "./PaymentMethodItemEdit";

interface PaymentMethodGroupProps {
  merchant?: Merchant
  useColumn?: boolean
  data: PaymentResourceAccess[]
  label?: string
  merchant_base_url?: string
}

export function PaymentMethodGroup(props: PaymentMethodGroupProps) {
  return (
    <Flex
      direction={props.useColumn ? 'column' : 'row'}
      bg={'#F7F7F7'}
      borderRadius={12}
      p={'12px 18px'}
      gap={'8px'}
      align={props.useColumn ? '' : 'center'}>
      <Text
        pr={'12%'}>
        { props.label }
      </Text>
      <Flex
        gap={'8px'}
        flex={1}
        w={'100%'}
        direction={'column'}>
        {
          props.data.map((pra: PaymentResourceAccess, i: number) => (
            props.useColumn 
            ? <PaymentMethodItem 
                data={pra}
                key={pra.id}
                merchant_base_url={props.merchant_base_url} /> 
            : <PaymentMethodItemEdit  
                data={pra}
                key={pra.id}
                merchant_base_url={props.merchant_base_url} />
          ))
        }
      </Flex>
    </Flex>
  );
}
