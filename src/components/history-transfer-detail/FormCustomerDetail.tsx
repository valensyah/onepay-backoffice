import { Flex, Text } from "@chakra-ui/react";
import { Merchant } from "data-design/src/entity/Merchant.entity";
import { XForm } from "../form/XForm";
import { SendMoneyTransaction } from 'data-design/src/entity/SendMoneyTransaction.entity';
import moment from "moment";

interface Transaction {
  transfer?: SendMoneyTransaction
}

export function FormCustomerDetail(props: Transaction) {
  return (
    <Flex
      p={'8px 24px'}
      direction={'column'}
      gap={'6px'}>
      <Text
        fontWeight={600}>
        Customer Detail
      </Text>
      <XForm
        type={'spec1'}
        gap={0}
        forms={[
            {
            label: 'Merchant',
            key: '',
            prefix: ':',
            type: 'constant',
            value: String(props.transfer?.merchant.name),
            placeholder: 'Reference',
            },
            {
            label: 'Customer Name',
            key: '',
            prefix: ':',
            type: 'constant',
            value: String(props.transfer?.account_name ?? '-'),
            placeholder: 'Reference',
            },
            {
            label : 'Payment Type',
            key: '',
            prefix: ':',
            type: 'constant',
            value: String(props.transfer?.pra_disburse?.assign_payment_method?.channel.name),
            placeholder: 'Reference',
            },
            {
            label: 'Account Number',
            key: '',
            prefix: ':',
            type: 'constant',
            value: String(props.transfer?.account_number),
            placeholder: 'Reference',
            }
        ]}
        />
    </Flex>
  );
}
