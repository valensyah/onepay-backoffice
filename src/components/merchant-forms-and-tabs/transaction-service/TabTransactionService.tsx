import { AButton } from "@/components/button/AButton";
import {
  Accordion,
  Flex,
  Text,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalFooter,
  ModalBody,
  ModalCloseButton,
  useDisclosure,
  Divider,
  useToast,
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
import { SwitchPGModal } from "@/components/modal/kind/SwitchPGModal";
import { ConfirmSwitchPG } from "@/components/modal/kind/ConfirmSwitchPG";
import { MasterPG } from "data-design/src/entity/MasterPG.entity";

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
  const { isOpen, onOpen, onClose } = useDisclosure();
  const confirmPG = useDisclosure();
  const [PG, setPG] = useState<MasterPG | null>(null);
  const [confirmation, setConfirmation] = useState<boolean>(false);
  const [item, setItem] = useState<PaymentResourceAccess>();
  const [disable, setDisable] = useState(true);
  const [dataSwitch, setDataSwitch] = useState<any>();
  const [formData, setFormData] = useState<any>("");
  const toast = useToast();

  async function submit(transferItem: TransactionServiceItemRequest) {
    setDataSubmit([transferItem]);
    modal?.open();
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

  const switchPG = async () => {
    try {
      const response = await axios.post(
        "/payment-resources-access/switch-pg",
        dataSwitch,
      );

      toast({
        title: "Success",
        description: "Switch PG Success",
        status: "success",
        position: "top",
        duration: 5000,
        isClosable: true,
      });

      // Close the modal and refresh data if needed
      setConfirmation(false);
      onClose();
      props.onRefresh && props.onRefresh();
    } catch (error: any) {
      const errorMessage =
        error.response?.data?.toString() || "Switch PG Failed";

      toast({
        title: "Error",
        description: errorMessage,
        status: "error",
        position: "top",
        duration: 5000,
        isClosable: true,
      });
    }
  };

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
        <Flex gap={'15px'}>
        <AButton
            bgColor={'#0085E4'}
            color={'#FFFFFF'}
            onClick={() => window.location.href = `/main/merchant-production/${id}/setup-transfer`}
          >
          Switching
        </AButton>
        <AButton
          bgColor={'#0085E4'}
          color={'#FFFFFF'}
          onClick={() =>
            (window.location.href = `/main/merchant-production/${id}/setup-transaction`)
          }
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
                    onOpen={onOpen}
                    setItem={setItem}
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

      <Modal isOpen={isOpen} onClose={onClose} size={"xl"}>
        <ModalOverlay />
        <ModalContent>
          <ModalHeader pl={"40px"} pt={"20px"}>
            <Text fontWeight={"extrabold"} fontSize={"20px"}>
              Switching PG
            </Text>
            <Text fontWeight={"light"} color={"#7E8587"}>
              You are allowed to switch to another payment gateway
            </Text>
          </ModalHeader>
          <Divider></Divider>
          <ModalBody padding={"0px"}>
            {confirmation ? (
              <ConfirmSwitchPG
                pg={PG}
                item={item}
                setDisable={setDisable}
                setDataSwitch={setDataSwitch}
                setFormData={setFormData}
              />
            ) : (
              <SwitchPGModal setPG={setPG} />
            )}
          </ModalBody>
          <Flex
            width={"full"}
            px={"40px"}
            pb={"40px"}
            pt={"40px"}
            direction={"row"}
            gap={"30px"}
          >
            <AButton
              color={"#7E8587"}
              bg={"white"}
              border={"1px"}
              borderColor={"#7E8587"}
              fontWeight={"bold"}
              width={"full"}
              onClick={() => {
                if (confirmation) {
                  setConfirmation(false);
                  setPG(null);
                  onClose();
                  return;
                }
                onClose();
              }}
            >
              Cancel
            </AButton>
            <AButton
              color={"#F8FBFF"}
              bg={"#2394E5"}
              fontWeight={"bold"}
              width={"full"}
              disabled={disable || !PG}
              onClick={() => {
                if (confirmation) {
                  // Double check to ensure we have valid data before calling API
                  if (disable || !PG || !dataSwitch) {
                    toast({
                      title: "Error",
                      description:
                        "Please complete all requirements before proceeding or check your Input PG Confirmation",
                      status: "error",
                      position: "top",
                      duration: 3000,
                      isClosable: true,
                    });
                    return;
                  }

                  // Additional safety check for required fields in dataSwitch
                  if (
                    !dataSwitch.pg_id ||
                    !dataSwitch.bulk_data?.length ||
                    !dataSwitch.bulk_data[0]?.assign_payment_method_id
                  ) {
                    toast({
                      title: "Error",
                      description: "Missing required data for switch operation",
                      status: "error",
                      position: "top",
                      duration: 3000,
                      isClosable: true,
                    });
                    return;
                  }

                  // All checks passed, proceed with switch
                  switchPG();
                  return;
                }
                setConfirmation(true);
              }}
            >
              Switch
            </AButton>
          </Flex>
        </ModalContent>
      </Modal>

      <Modal isOpen={confirmPG.isOpen} onClose={confirmPG.onClose} size={"xl"}>
        <ModalOverlay />
        <ModalContent>
          <ModalHeader pl={"40px"} pt={"20px"}>
            <Text fontWeight={"extrabold"} fontSize={"20px"}>
              Switching PG
            </Text>
          </ModalHeader>
          <Divider></Divider>
          <ModalBody padding={"0px"}>
            <SwitchPGModal setPG={setPG} />
          </ModalBody>
        </ModalContent>
      </Modal>
    </Flex>
  );
}
