"use client";
import { XForm } from "@/components/form/XForm";
import { Flex, Text, Card, CardBody, useToast } from "@chakra-ui/react";
import { useState, useEffect } from "react";
import { MasterPG } from "data-design/src/entity/MasterPG.entity";
import { PaymentResourceAccess } from "data-design/src/entity/PaymentResourceAccess.entity";

interface SwitchPG {
  pg: MasterPG | null;
  currentPG?: String;
  setDisable: (e: boolean) => void;
  setDataSwitch: (e: {
    pg_id: Number;
    merchant_id: number | undefined;
    is_bulk: Boolean;
    bulk_data: [
      {
        assign_payment_method_id: number;
      },
    ];
  }) => void;
  setFormData: (e: string) => void;
  item?: PaymentResourceAccess; // Added to access the item property
}

export function ConfirmSwitchPG(props: SwitchPG) {
  const [selected, setSelected] = useState<number | null>(null);
  const [formVal, setFormVal] = useState("");
  const toast = useToast();

  // Reset disable status on mount to ensure proper validation flow
  useEffect(() => {
    props.setDisable(true);
  }, [props.setDisable]);

  // Validate if we have access to payment method ID
  useEffect(() => {
    if (!props.item?.assign_payment_method?.id) {
      toast({
        title: "Error",
        description: "Payment method ID is missing",
        status: "error",
        duration: 3000,
        isClosable: true,
      });
      props.setDisable(true);
    }
  }, [props.item?.assign_payment_method?.id, props.setDisable]);

  // Function to validate input and show toast after typing finished
  const validateInput = (value: string) => {
    const pgNameUpper = props.pg?.name.toUpperCase() || "";

    if (!value || value.trim() === "") {
      props.setDisable(true);
      toast({
        title: "Validation Error",
        description: "Input cannot be empty",
        status: "error",
        duration: 3000,
        isClosable: true,
      });
    } else if (value !== pgNameUpper) {
      props.setDisable(true);
      toast({
        title: "Validation Error",
        description: "Input must exactly match the PG name",
        status: "error",
        position: "top",
        duration: 3000,
        isClosable: true,
      });
    } else if (!props.item?.assign_payment_method?.id) {
      props.setDisable(true);
      toast({
        title: "Error",
        description: "Payment method ID is missing",
        status: "error",
        position: "top",
        duration: 3000,
        isClosable: true,
      });
    } else if (!props.pg?.id) {
      props.setDisable(true);
      toast({
        title: "Error",
        description: "Payment Gateway ID is missing",
        status: "error",
        position: "top",
        duration: 3000,
        isClosable: true,
      });
    } else {
      props.setDisable(false);
      props.setDataSwitch({
        is_bulk: false,
        pg_id: props.pg.id,
        merchant_id: props.item?.merchant?.id,
        bulk_data: [
          {
            assign_payment_method_id: props.item.assign_payment_method.id,
          },
        ],
      });
    }
  };

  return (
    <Flex px={"40px"} pt={"40px"} direction={"column"}>
      <Card padding={"0px"} mb={"16px"}>
        <CardBody padding={"16px"}>
          <Flex
            width={"full"}
            direction={"row"}
            justify={"center"}
            gap={"16px"}
            alignItems={"center"}
          >
            <Text color={"#555770"} fontWeight={"semibold"} fontSize={"17px"}>
              {props.item?.assign_payment_method?.pg?.name}
            </Text>
            <Text fontWeight={"light"} color={"#555770"} fontSize={"12px"}>
              Switch to
            </Text>
            <Text color={"#555770"} fontWeight={"semibold"} fontSize={"17px"}>
              {props.pg?.name.toUpperCase()}
            </Text>
          </Flex>
        </CardBody>
      </Card>
      <Flex direction={"column"} gap={"4px"}>
        <XForm
          forms={[
            {
              label: `To confirm, Type "${props.pg?.name.toUpperCase()}" in the box below`,
              key: "team_additional_fee",
              placeholder: `Type "${props.pg?.name.toUpperCase()}" ...`,
              type: "text",
              isRequired: true,
              value: formVal,
              onChange: (value: string) => {
                setFormVal(value);
                props.setFormData(value);

                // Disable button during typing
                const pgNameUpper = props.pg?.name.toUpperCase() || "";
                if (
                  value &&
                  value.trim() !== "" &&
                  value === pgNameUpper &&
                  props.item?.assign_payment_method?.id &&
                  props.pg?.id
                ) {
                  props.setDisable(false);
                  props.setDataSwitch({
                    is_bulk: false,
                    pg_id: props.pg.id,
                    merchant_id: props.item?.merchant?.id,
                    bulk_data: [
                      {
                        assign_payment_method_id:
                          props.item.assign_payment_method.id,
                      },
                    ],
                  });
                } else {
                  validateInput(formVal);
                  props.setDisable(true);
                }
              },
            },
          ]}
        />
        <Flex direction={"row"} gap={"4px"} mt={"4px"}>
          <svg
            width="16"
            height="13"
            viewBox="0 0 16 13"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M2.35259 12.75H13.6476C14.8026 12.75 15.5226 11.4975 14.9451 10.5L9.29759 0.742498C8.72009 -0.255002 7.28009 -0.255002 6.70259 0.742498L1.05509 10.5C0.477591 11.4975 1.19759 12.75 2.35259 12.75ZM8.00009 7.5C7.58759 7.5 7.25009 7.1625 7.25009 6.75V5.25C7.25009 4.8375 7.58759 4.5 8.00009 4.5C8.41259 4.5 8.75009 4.8375 8.75009 5.25V6.75C8.75009 7.1625 8.41259 7.5 8.00009 7.5ZM8.75009 10.5H7.25009V9H8.75009V10.5Z"
              fill="#FF6933"
              fillOpacity="0.7"
            />
          </svg>
          <Text color={"#FF6933B2"} fontSize={"12px"}>
            switching to this PG will affect the transactions merchant
          </Text>
        </Flex>
      </Flex>
    </Flex>
  );
}
