import { AButton } from "@/components/button/AButton";
import {
  Accordion,
  Flex,
  Text,
} from "@chakra-ui/react";
import { Merchant } from "data-design/src/entity/Merchant.entity";
import { useRouter } from "next/router";
import _ from "lodash";
import { TransactionServiceAcordionItem } from "./TransactionServiceAcordionItem";
import { PaymentResourceAccess } from "data-design/src/entity/PaymentResourceAccess.entity";
import { useEffect, useState } from "react";
import { FeeType } from "data-design/src/entity/fee-type.enum";
import axios from "axios";
import { ModalInfo, OnModalReady } from "@/components/modal/ModalInfo";
import { FeeSuccessModal } from "@/components/modal/kind/FeeSuccessModal";
import { FeeYesNoModal } from "@/components/modal/kind/FeeYesNoModal";
import { AssignPaymentMethod } from "data-design/src/entity/AssignPaymentMethod.entity";
import ModalSwitchPg from "@/components/modal/kind/ModalSwitchPg";

interface TabTransactionServiceProps {
  loading?: boolean;
  merchant?: Merchant;
  onRefresh?(): void;
  merchant_base_url?: string;
}

export interface TransactionServiceRequest {
  merchant_id?: number;
  list_pra: TransactionServiceItemRequest[];
}

export interface TransactionServiceItemRequest {
  assign_payment_method_id: number;
  channel_id: number;
  fee: number;
  additional_fee: number;
  base_system_fee: number;
  base_system_fee_type: FeeType;
  base_fee: number;
  base_fee_type: FeeType;
  aggregator_fee: number;
  aggregator_additional_fee: number;
  third_party_fee: number;
  third_party_additional_fee: number;
  company_fee: number;
  company_additional_fee: number;
  team_fee: number;
  team_additional_fee: number;
  partner_fee: number;
  partner_additional_fee: number;
}

export function TabTransactionService(props: TabTransactionServiceProps) {
  const router = useRouter();
  const { id } = router.query;
  const [loading_submit, setLoadingSubmit] = useState<boolean>(false);
  const [modal, setModal] = useState<OnModalReady>();
  const [modal_success, setModalSuccess] = useState<OnModalReady>();
  const [dataSubmit, setDataSubmit] = useState<TransactionServiceItemRequest[]>(
    [],
  );
  const group_payment_resources = _.groupBy(
    props.merchant?.list_payment_resources_access ?? [],
    (x) => x.assign_payment_method.channel.group,
  );

  const [selectedToSwitchPg, setSelectedToSwitchPg] = useState<PaymentResourceAccess | null>(null)
  const [bulkData, setBulkData] = useState<AssignPaymentMethod[]>(
    Object.values(group_payment_resources).map((x) => x[0].assign_payment_method)
  )
  const [type, setType] = useState<'bulk' | 'single'>('single')
  const [openModalSwitchPg, setOpenModalSwitchPg] = useState<boolean>(false)

  async function submit(transferItem: TransactionServiceItemRequest) {
    setDataSubmit([transferItem]);
    modal?.open();
  }

  useEffect(() => {
    setBulkData(
      Object.values(group_payment_resources).map((x) => x[0].assign_payment_method)
    )
  }, [group_payment_resources])

  function handleBulkSwitch() {
    setType('bulk')
    setOpenModalSwitchPg(true)
  }

  async function onSubmitConfirm() {
    setLoadingSubmit(true);
    try {
      const body: TransactionServiceRequest = {
        merchant_id: props.merchant?.id,
        list_pra: dataSubmit,
      };
      await axios.post("/payment-resources-access-item", body);
      props.onRefresh && props.onRefresh();
      modal_success?.open();
    } catch (err: any) {
      alert(err.response.data.toString());
    } finally {
      setLoadingSubmit(false);
    }
  }

  return (
    <Flex direction={"column"} p={"24px 24px"} gap={"16px"}>
      <Flex justify={"space-between"}>
        <Flex
          fontSize={".8em"}
          align={"center"}
          gap={"3px"}
          bg={"rgba(231, 0, 0, 0.05)"}
          p={"10px 16px"}
          borderRadius={8}
        >
          <Text>Submit by :</Text>
          <Text fontWeight={700} color={"#E70000"} fontSize={"1.1em"}>
            {props.merchant?.list_payment_resources_access[0]?.admin?.name}
          </Text>
        </Flex>
        <Flex gap={"8px"}>
          <AButton isDisabled={props.merchant?.list_payment_resources_access.length == 0} onClick={() => {
            handleBulkSwitch()
          }} >
            Switching PG Bulk
          </AButton>
          <AButton
            color={'#FFFFFF'}
            onClick={() => window.location.href = `/main/merchant-production/${id}/setup-transaction`}
          >
            Setup Transaction Service
          </AButton>
        </Flex>
      </Flex>


      <Flex direction={"column"} gap={"16px"}>
        {Object.keys(group_payment_resources).map((key: string, i: number) => (
          <Flex key={key} direction={"column"}>
            <Text fontSize={"15px"} mb={2} fontWeight={500} color={"#7E8587"}>
              {key.replace(/_/g, " ")}
            </Text>
            <Accordion allowToggle>
              {group_payment_resources[key]?.map(
                (data: PaymentResourceAccess) => (
                  <TransactionServiceAcordionItem
                    data={data}
                    merchant_base_url={props.merchant_base_url}
                    key={data.id}
                    onSubmit={submit}
                    onSwitchPg={(item) => {
                      setSelectedToSwitchPg(item)
                      setType('single')
                      setOpenModalSwitchPg(true)
                    }}
                  />
                ),
              )}
            </Accordion>
          </Flex>
        ))}
      </Flex>

      <ModalInfo
        withoutClose
        mdWidth={450}
        setOnModalReady={setModal}
        title={""}
      >
        <FeeYesNoModal
          loading={loading_submit}
          onCancel={() => modal?.close()}
          onConfirm={onSubmitConfirm}
        />
      </ModalInfo>

      <ModalInfo
        withoutClose
        mdWidth={450}
        setOnModalReady={setModalSuccess}
        title={""}
      >
        <FeeSuccessModal
          onOK={() => {
            modal_success?.close();
            modal?.close();
          }}
        />
      </ModalInfo>

      <ModalSwitchPg
        isOpen={openModalSwitchPg}
        onClose={() => {
          setOpenModalSwitchPg(false)
          setSelectedToSwitchPg(null)
        }}
        merchant={props.merchant}
        currentPg={selectedToSwitchPg?.assign_payment_method}
        type={type}
        onRefresh={() => {
          props.onRefresh && props.onRefresh()
        }}
        bulkData={bulkData}
      />
    </Flex>
  );
}
