import { AButton } from "@/components/button/AButton";
import { XInputSelect } from "@/components/form/input/XInputSelect";
import { XInputText } from "@/components/form/input/XInputText";
import { currencyFormatter } from "@/components/input-number";
import { XTable } from "@/components/table/XTable";
import { Flex, Image, Text } from "@chakra-ui/react";
import { Merchant } from "data-design/src/entity/Merchant.entity";
import { Transaction } from "data-design/src/entity/Transaction.entity";
import ro from "date-fns/esm/locale/ro/index.js";
import { useEffect, useState } from "react";

export enum MatchingTrxSearchType {
  Amount = 'Amount',
  'Trx Id' = 'Trx Id',
  'Payment Type' = 'Payment Type'
}

interface FindMatchingTransactionModalProps {
  listTransaction: Transaction[]
  onChangeSearch(type: MatchingTrxSearchType, q: string): void
  onSelected?(transaction: Transaction): void
  onConfirm?(): void
  onCancel?(): void
  loading?: boolean
}

const TYPING_TIME_DELAY = 500;
export function FindMatchingTransactionModal(props: FindMatchingTransactionModalProps) {
  const [type, setType] = useState<MatchingTrxSearchType>(MatchingTrxSearchType.Amount);
  const [q, setQ] = useState<string>('');

  useEffect(() => {
    const timeout_id = setTimeout(() => props.onChangeSearch(type, q), TYPING_TIME_DELAY);
    return () => clearTimeout(timeout_id);
  }, [type, q]);

  return (
    <Flex
      pt={'20px'}
      m={'-24px'}
      direction={'column'}
      gap={'12px'}>
      <Flex
        gap={'12px'}
        px={'24px'}
        pt={'7px'}>
        <Flex>
          <XInputSelect
            options={Object.values(MatchingTrxSearchType).map((value: any) => ({
              label: value,
              value
            }))}
            leftItem={<Image
              ml={'12px'}
              w={'20px'}
              h={'20px'}
              objectFit={'contain'}
              src={'/icons/icon-search.svg'} />}
            placeholder={'Select'}
            key={''}
            value={type}
            onChange={setType}
            style={{
              width: '200px'
            }}
            type={"dropdown"} />
        </Flex>
        <Flex
          flex={1}>
          <XInputText
            placeholder={'Search'}
            key={''}
            containerStyle={{
              flex: 1
            }}
            type={'text'}
            value={q}
            onChange={setQ} />
        </Flex>
      </Flex>
      <XTable
        loading={props.loading}
        data={{
          onRowClick: props.onSelected,
          header: [{
            label: 'No',
            key: 'index'
          }, {
            label: 'Trx Id',
            key: 'id'
          }, {
            label: 'Date',
            key: 'date'
          }, {
            label: 'Merchant',
            key: 'merchant',
            renderValue(row: Transaction) {
              return row.merchant.name;
            }
          }, {
            label: 'Amount (IDR)',
            key: 'amount',
            renderValue(row: Transaction) {
              return currencyFormatter.format(row.amount);
            }
          }, {
            label: 'Customer Name',
            key: 'customer_name',
            renderValue(row: Transaction) {
              return row.contact[0]?.contact?.fullname ?? '-';
            }
          }, {
            label: 'Status',
            key: 'status'
          }],
          data: props.listTransaction
        }} />
    </Flex>
  );
}
