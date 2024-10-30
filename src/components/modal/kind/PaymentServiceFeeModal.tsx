import { AButton } from "@/components/button/AButton";
import { PaymentMethodItemSelect } from "@/components/payment-method/PaymentMethodItemSelect";
import { CircularProgress, Flex, Spinner, Text } from "@chakra-ui/react";
import axios from "axios";
import { AvailablePaymentMethod } from "data-design/src/entity/AvailablePaymentMethod.entity";
import { FeeType } from "data-design/src/entity/fee-type.enum";
import { Merchant } from "data-design/src/entity/Merchant.entity";
import { PaymentResourceAccess } from "data-design/src/entity/PaymentResourceAccess.entity";
import _ from "lodash";
import { useEffect, useState } from "react";
import { ModalInfo, OnModalReady } from "../ModalInfo";
import { FeeYesNoModal } from "./FeeYesNoModal";

interface PaymentServiceFeeModalProps {
  loading?: boolean
  merchant?: Merchant
  onSubmit?(): void
  selectedIds: number[]
  onSelected?(id: number, fee: number, fee_type: FeeType, additional_fee: number, additional_fee_type: FeeType, selected: boolean): void
  merchant_base_url?: string
}

export function PaymentServiceFeeModal(props: PaymentServiceFeeModalProps) {
  const [loading, setLoading] = useState<boolean>(false);
  const [list_available_pr, setListAvailablePR] = useState<AvailablePaymentMethod[]>([]);
  const [modal, setModal] = useState<OnModalReady>();
  const group_list_payment = _.groupBy(list_available_pr, x => x.group);

  async function init() {
    setLoading(true);
    try {
      setListAvailablePR((await axios.get('/available-payment-method')).data);
    } catch (err: any) {
      alert(err.response.data.toString());
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    init();
  }, []);

  return (
    <Flex
      direction={'column'}
      gap={'12px'}>
      { loading && <Spinner /> }
      {
        !loading && Object.keys(group_list_payment).map((key: string, i: number) => (
          <Flex 
            key={key}
            gap={'12px'}
            direction={'column'}>
            <Text>
              { key }
            </Text>
            <Flex
              gap={'5px'}
              direction={'column'}>
              {
                group_list_payment[key].map((available_pr: AvailablePaymentMethod, j: number) => (
                  <PaymentMethodItemSelect 
                    data={available_pr}
                    merchant_base_url={props.merchant_base_url}
                    pra={props.merchant?.list_payment_resources_access.find((pra: PaymentResourceAccess) => pra.available_payment_method.id == available_pr.id)}
                    key={available_pr.id}
                    selected={props.selectedIds.includes(available_pr.id)}
                    onSelect={(fee: number, fee_type: FeeType, additional_fee: number, additional_fee_type: FeeType, selected: boolean) => {
                      console.log(`test: ${fee} - ${fee_type} - ${additional_fee} - ${additional_fee_type} - ${selected}`);
                      props.onSelected && props.onSelected(available_pr.id, fee, fee_type, additional_fee, FeeType.PERCENT, selected)
                    }} />
                ))
              }
            </Flex>
          </Flex>
        ))
      }
      <Flex
        justify={'flex-end'}>
        <ModalInfo
          withoutClose
          mdWidth={450}
          setOnModalReady={setModal}
          title={''}
          trigger={
            <AButton>
              Submit Fee
            </AButton>
          }>
          <FeeYesNoModal
            loading={props.loading}
            onCancel={() => modal?.close()}
            onConfirm={props.onSubmit} />
        </ModalInfo>
      </Flex>
    </Flex>
  );
}
