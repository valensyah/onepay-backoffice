import { AButton } from "@/components/button/AButton";
import { FeeSuccessModal } from "@/components/modal/kind/FeeSuccessModal";
import { PaymentServiceFeeModal } from "@/components/modal/kind/PaymentServiceFeeModal";
import { ModalInfo, OnModalReady } from "@/components/modal/ModalInfo";
import { PaymentMethodGroup } from "@/components/payment-method/PaymentMethodGroup";
import { Flex, Text } from "@chakra-ui/react";
import axios from "axios";
import { FeeType } from "data-design/src/entity/fee-type.enum";
import { Merchant } from "data-design/src/entity/Merchant.entity";
import { PaymentResourceAccess } from "data-design/src/entity/PaymentResourceAccess.entity";
import _ from "lodash";
import { useState } from "react";

export interface PaymentServiceRequest {
  merchant_id?: number
  list_pra: PaymentServiceItemRequest[]
}

export interface PaymentServiceItemRequest {
  available_payment_method_id: number
  fee: number
  fee_type: FeeType
  additional_fee: number
  additional_fee_type: FeeType
}

interface TabPaymentServicesProps {
  merchant?: Merchant
  onRefresh?(): void
  merchant_base_url?: string
}

export function TabPaymentServices(props: TabPaymentServicesProps) {
  const [modal, setModal] = useState<OnModalReady>();
  const [modal_success, setModalSuccess] = useState<OnModalReady>();
  const [loading_submit, setLoadingSubmit] = useState<boolean>(false);
  const [list_req_item, setListReqItem] = useState<PaymentServiceItemRequest[]>((props.merchant?.list_payment_resources_access ?? []).map((pra: PaymentResourceAccess) => ({
    available_payment_method_id: pra.available_payment_method.id,
    fee: pra.fee,
    fee_type: pra.fee_type,
    additional_fee: pra.aditional_fee,
    additional_fee_type: pra.aditional_fee_type
  })));
  const group_payment_resources = _.groupBy((props.merchant?.list_payment_resources_access ?? []), x => x.available_payment_method.group);

  function onSelected(id: number, fee: number, fee_type: FeeType, additional_fee: number, additional_fee_type: FeeType, selected: boolean) {
    if (selected) {
      setListReqItem([
        ...list_req_item.filter((psir: PaymentServiceItemRequest) => psir.available_payment_method_id !== id),
        {
          available_payment_method_id: id,
          fee,
          fee_type,
          additional_fee,
          additional_fee_type
        }
      ]);
    } else {
      setListReqItem(list_req_item.filter((psir: PaymentServiceItemRequest) => psir.available_payment_method_id != id));
    }
  }

  async function submit() {
    setLoadingSubmit(true);
    try {
      const body: PaymentServiceRequest = {
        merchant_id: props.merchant?.id,
        list_pra: list_req_item
      };
      await axios.post('/payment-resources-access', body);
      props.onRefresh && props.onRefresh();
      modal_success?.open();
    } catch (err: any) {
      alert(err.response.data.toString());
    } finally {
      setLoadingSubmit(false);
    }
  }

  return (
    <Flex
      direction={'column'}
      p={'8px 24px'}
      gap={'16px'}>
      <Flex justify={'space-between'}>
        <Text
          fontWeight={600}>
          Active Payment Method
        </Text>
        <ModalInfo
          mdWidth={'60%'}
          setOnModalReady={setModal}
          title={'Setup Payment Service'}
          trigger={
            <AButton variant='outline'>
              Setup Payment Service
            </AButton>
          }>
          <PaymentServiceFeeModal
            onSubmit={submit}
            merchant={props.merchant}
            selectedIds={list_req_item.map(x => x.available_payment_method_id)}
            onSelected={onSelected}
            loading={loading_submit}
            merchant_base_url={props.merchant_base_url} />
        </ModalInfo>
      </Flex>
      <Flex
        direction={'column'}
        gap={'12px'}>
        {
          Object.keys(group_payment_resources).map((key: string) => (
            <PaymentMethodGroup
              merchant={props.merchant}
              key={key}
              label={key}
              data={group_payment_resources[key]}
              useColumn
              merchant_base_url={props.merchant_base_url} />
          ))
        }
      </Flex>
      <ModalInfo
        withoutClose
        mdWidth={450}
        setOnModalReady={setModalSuccess}
        title={''}>
        <FeeSuccessModal
          onOK={() => {
            modal_success?.close();
            modal?.close();
          }} />
      </ModalInfo>
    </Flex>
  );
}
