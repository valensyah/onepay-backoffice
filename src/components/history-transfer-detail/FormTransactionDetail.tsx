import { Flex, Text } from "@chakra-ui/react";
import { Merchant } from "data-design/src/entity/Merchant.entity";
import { XForm } from "../form/XForm";
import { SendMoneyTransaction } from "data-design/src/entity/SendMoneyTransaction.entity";
import moment from "moment";
import { formatRupiah } from "../input-number";

interface Transaction {
  transfer?: SendMoneyTransaction
}

export function FormTransactionDetail(props: Transaction) {
  return (
    <Flex
      p={'8px 24px'}
      direction={'column'}
      gap={'6px'}>
      <Text
        fontWeight={600}>
        Transaction Detail
      </Text>
      <XForm
            type={'spec1'}
            gap={0}
            forms={[
            {
                label: 'Transaction Date ',
                key: '',
                prefix: ':',
                type: 'constant',
                value: moment(
                String(props.transfer?.created_at),
                ).format('YYYY-MM-DD HH:mm:ss'),
                placeholder: 'Reference',
            },
            {
                label: 'Amount (IDR)',
                key: '',
                prefix: ':',
                type: 'constant',
                value: formatRupiah(Number(props.transfer?.amount)),
                placeholder: 'Reference',
            },
            {
                label: 'Fee (IDR)',
                key: '',
                prefix: ':',
                type: 'constant',
                value: Number(
                props.transfer?.fee_final,
                ).toString(),
            },
            {
                label: 'Aditional Fee (IDR)',
                key: '',
                prefix: ':',
                type: 'constant',
                value: formatRupiah(Number(
                  props.transfer?.aditional_fee_final,
                  )),
              },
              {
                  label: 'Fee Final (IDR)',
                  key: '',
                  prefix: ':',
                  type: 'constant',
                  value: formatRupiah((
                  Number(props.transfer?.aditional_fee_final) +
                  Number(props.transfer?.fee_final)
                  )),
              },
              {
                  label: 'Status',
                  key: '',
                  prefix: ':',
                  type: 'badge',
                  color:
                  props.transfer?.status === 'SUCCESS'
                      ? 'green' : props.transfer?.status === 'ON_PROCESS' 
                      ? 'yellow' : 'red',
                  value: String(props.transfer?.status),
                  placeholder: 'Reference',
              },
              ]}
          />
    </Flex>
  );
}
