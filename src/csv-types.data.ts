import { Transaction } from "data-design/src/entity/Transaction.entity"

export interface CSVUploadItem {
  trx_id: string
  date: string
  amount: string
}

export interface ReconcileItem {
  trx_id: string | number
  csv_row: string
}

export interface TransactionAndCSV {
  list_transaction: Transaction[]
  list_csv: CSVUploadItem[]
}

export interface TransactionManualAssign {
  csv_item: CSVUploadItem
  transaction: Transaction
}

export interface DANACSVFile {
  SETTLEMENT_TXN_ID: string;
  TXN_ID: string;
  TXN_TYPE: string;
  ACQUIREMENT_ID: string;
  MID: string;
  SETTLE_DATE: string;
  MERCHANT_NAME: string;
  TXN_AMOUNT: string;
  TXN_CURRENCY: string;
  TXN_DATE: string;
  ORIGINAL_TXN_ID: string;
  ORIGINAL_TXN_DATE: string;
  MERCHANT_COMMISSION: string;
  SERVICE_TAX: string;
  WITHHOLDING_TAX: string;
  SETTLE_AMOUNT: string;
  MERCHANT_TRANS_ID: string;
  MERCHANT_REQUEST_ID: string;
  PAY_METHOD: string;
  MERCHANT_CUST_ID: string;
  SHOP_ID: string;
}
