import { Flex } from "@chakra-ui/react";
import { Merchant } from "data-design/src/entity/Merchant.entity";
import { FormPaymentDetail } from "./FormPaymentDetail";
import { FormTransactionDetail } from "./FormTransactionDetail";
import { FormCustomerDetail } from "./FormCustomerDetail";
import { FormTransferDate } from "./FormTransferDate";
import { SendMoneyTransaction } from 'data-design/src/entity/SendMoneyTransaction.entity';


interface Transaction {
  transfer_transaction?: SendMoneyTransaction
}

export function DetailTransfer(props: Transaction) {
  return (
    <Flex direction={'column'} w={'100%'} gap={'30px'}>
      <FormPaymentDetail
        transfer={props.transfer_transaction} />
      {<FormTransactionDetail
        transfer={props.transfer_transaction} /> }
       <FormCustomerDetail
        transfer={props.transfer_transaction} />
       <FormTransferDate
        transfer={props.transfer_transaction} />
    </Flex>
  );
}
