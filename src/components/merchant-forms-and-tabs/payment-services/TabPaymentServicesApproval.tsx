import { AButton } from "@/components/button/AButton";
import { FeeSuccessModal } from "@/components/modal/kind/FeeSuccessModal";
import { PaymentServiceFeeModal } from "@/components/modal/kind/PaymentServiceFeeModal";
import { SalesApproveModal } from "@/components/modal/kind/SalesApproveModal";
import { SalesDeclineModal } from "@/components/modal/kind/SalesDeclineModal";
import { ModalInfo, OnModalReady } from "@/components/modal/ModalInfo";
import { PaymentMethodGroup } from "@/components/payment-method/PaymentMethodGroup";
import { Flex, Text } from "@chakra-ui/react";
import axios from "axios";
import { FeeType } from "data-design/src/entity/fee-type.enum";
import { Merchant, MerchantPaymentMethodStatus } from "data-design/src/entity/Merchant.entity";
import { PaymentResourceAccess } from "data-design/src/entity/PaymentResourceAccess.entity";
import _ from "lodash";
import { useState } from "react";
import { PaymentServiceItemRequest, PaymentServiceRequest } from "./TabPaymentServices";

interface TabPaymentServicesApprovalProps {
  merchant?: Merchant
  onRefresh?(): void
  merchant_base_url?: string
}

export function TabPaymentServicesApproval(props: TabPaymentServicesApprovalProps) {
  const [modal, setModal] = useState<OnModalReady>();
  const [modal_success, setModalSuccess] = useState<OnModalReady>();
  const [approve, setApprove] = useState<Boolean>(false);
  const [modal_approve, setModalApprove] = useState<OnModalReady>();
  const [modal_reject, setModalReject] = useState<OnModalReady>();
  const [loading_submit, setLoadingSubmit] = useState<boolean>(false);
  const [loading_approval, setLoadingApproval] = useState<boolean>(false);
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
      setApprove(false);
      modal_success?.open();
    } catch (err: any) {
      alert(err.response.data.toString());
    } finally {
      setLoadingSubmit(false);
    }
  }

  async function confirm(approve: boolean) {
    setLoadingApproval(true);
    try {
      await axios.post(`/payment-resources-access/${props.merchant?.id}/approval`, {
        approve
      });
      props.onRefresh && props.onRefresh();
      setApprove(true);
      modal_success?.open();
      modal_approve?.close();
      modal_reject?.close();
    } catch (err: any) {
      alert(err.response.data.toString());
    } finally {
      setLoadingApproval(false);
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
      { (props.merchant?.list_payment_resources_access?.length ?? 0) > 0 && <Flex>
        <Flex
          fontSize={'.8em'}
          align={'center'}
          gap={'3px'}
          bg={'#E5F0FF'}
          p={'12px 18px'}
          borderRadius={8}>
          <Text>
            Submit by :
          </Text>
          <Text
            fontWeight={700}
            fontSize={'1.1em'}>
            { props.merchant?.list_payment_resources_access[0]?.admin?.name }
          </Text>
        </Flex>
      </Flex> }
      <Flex
        direction={'column'}
        gap={'12px'}>
        {
          Object.keys(group_payment_resources).map((key: string) => (
            <PaymentMethodGroup
              key={key}
              merchant={props.merchant}
              label={key}
              data={group_payment_resources[key]}
              merchant_base_url={props.merchant_base_url} />
          ))
        }
      </Flex>
      {props.merchant?.payment_method_status != MerchantPaymentMethodStatus.VERIFIED && <Flex
        alignSelf={'flex-end'}
        gap={'12px'}>
        <ModalInfo
          withoutClose
          mdWidth={450}
          setOnModalReady={setModalApprove}
          trigger={
            <AButton variant="outline">
              Approve
            </AButton>
          }
          title={''}>
          <SalesApproveModal
            loading={loading_approval}
            merchant={props.merchant}
            onConfirm={() => confirm(true)}
            onCancel={() => modal_approve?.close()} />
        </ModalInfo>
        <ModalInfo
          withoutClose
          mdWidth={450}
          setOnModalReady={setModalReject}
          trigger={
            <AButton variant="outline">
              Reject
            </AButton>
          }
          title={''}>
          <SalesDeclineModal
            loading={loading_approval}
            merchant={props.merchant}
            onConfirm={() => confirm(false)}
            onCancel={() => modal_reject?.close()} />
        </ModalInfo>
      </Flex>}

      <ModalInfo
        withoutClose
        mdWidth={450}
        setOnModalReady={setModalSuccess}
        title={''}>
        <FeeSuccessModal
          approve= {approve ? true : false}
          onOK={() => {
            modal_success?.close();
            modal?.close();
          }} />
      </ModalInfo>
    </Flex>
  );
}
