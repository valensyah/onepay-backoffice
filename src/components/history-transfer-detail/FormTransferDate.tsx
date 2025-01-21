import { Flex, Text } from "@chakra-ui/react";
import { Merchant } from "data-design/src/entity/Merchant.entity";
import { XForm } from "../form/XForm";
import { SendMoneyTransaction } from "data-design/src/entity/SendMoneyTransaction.entity";

interface Transaction {
  transfer?: SendMoneyTransaction
}

export function FormTransferDate(props: Transaction) {
  return (
    <Flex
      p={'8px 24px'}
      direction={'column'}
      gap={'6px'}>
      <Text
        fontWeight={600}>
        Transfer Date
      </Text>
      <XForm
        type={'spec1'}
        gap={0}
        forms={[{
          label: 'Created',
          key: '',
          prefix: ':',
          type: 'date',
          value: props.transfer?.created_at,
          placeholder: 'Created'
        }, {
          label: 'Success',
          key: '',
          prefix: ':',
          type: 'date',
          placeholder: 'Success',
          value: props.transfer?.updated_at
        }]} />
    </Flex>
  );
}
