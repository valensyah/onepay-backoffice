import { AvailablePaymentMethod } from "data-design/src/entity/AvailablePaymentMethod.entity";
import { Merchant } from "data-design/src/entity/Merchant.entity";

export namespace DashboardData {

  export interface TotalTransfer {
    sum: number | null;
  }

  export interface PgDailyLimit {
    pg_id: number;
    pg_name: string;
    max_daily_amount: number;
    pg_daily_stats: number;
    is_limit: boolean;
  }

  export interface ReportVolume {
    total_paid_amount: number;
    total_settled_amount: number;
    send_money_success_amount: number;
  }

  export interface CountTransaction {
    count_failed_transaction: number;
    count_paid_transaction: number;
    count_settled_transaction: number;
    count_unpaid_transaction: number;
  }

  export interface DailyTrx {
    date: Date;
    value_cash_in: number;
    value_cash_out: number;
  }

  export interface VolumeTrxByGroup {
    type_id: number
    total: number
  }

  export interface VolumeTrxWithPM {
    payment_method?: AvailablePaymentMethod
    total: number
  }

  export interface CountTransfer {
    count_send_money_success: number;
    count_send_money_on_process: number;
    count_send_money_failed: number;
  }

  export interface SummaryDashboard {
    total_merchant_balance: number;
    transaction_by_payment_type: VolumeTrxWithPM[];
    daily_transaction: DailyTrx[];
    dailyTrxResults: DailyTrx[];
    latest_verified_merchant: Merchant[];
    count_verified_merchant: number;
    total_transfer: TotalTransfer;
    report_volume: ReportVolume;
    count_transaction: CountTransaction;
    is_limit: boolean;
    max_daily_amount: number;
    count_transfer: CountTransfer;
    pg_daily_limit_stats: PgDailyLimit[];
  }

  export interface SummaryThreshold {
    pg_daily_limit_stats: PgDailyLimit[];
  }
}