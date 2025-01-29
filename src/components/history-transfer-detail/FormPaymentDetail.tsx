import { Flex, Text } from "@chakra-ui/react";
import { Merchant } from "data-design/src/entity/Merchant.entity";
import { XForm } from "../form/XForm";
import { SendMoneyTransaction } from "data-design/src/entity/SendMoneyTransaction.entity";

interface Transaction {
  transfer?: SendMoneyTransaction
}

export function FormPaymentDetail(props: Transaction) {
  return (
    <Flex
      p={'8px 24px'}
      direction={'column'}
      gap={'6px'}>
      <Text
        fontWeight={600}>
        Payment Detail
      </Text>
      <XForm
        type={'spec1'}
        gap={0}
        forms={[
            {
            label: 'Partner Reff',
            key: '',
            prefix: ':',
            type: 'constant',
            value: String(props.transfer?.partner_reff),
            },
            {
            label: 'Payment Gateway',
            key: '',
            prefix: ':',
            type: 'badge',
            value: String(
                props.transfer?.pg_name || props.transfer?.pra_disburse?.assign_payment_method?.pg?.name,
            ),
            placeholder: 'Reference',
            },
            {
            label: 'PG Code',
            key: '',
            prefix: ':',
            type: 'constant',
            value: String(
                props.transfer?.pg_code || props.transfer?.pra_disburse?.assign_payment_method?.pg?.pg_code,
            ),
            placeholder: 'Reference',
            },
        ]}
        />
    </Flex>
  );
}
