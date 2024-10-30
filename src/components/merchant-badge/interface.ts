import { Merchant } from "data-design/src/entity/Merchant.entity";

export interface MerchantData extends Merchant {
  approved_date?: string
}
