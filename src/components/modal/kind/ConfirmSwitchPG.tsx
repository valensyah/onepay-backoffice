"use client"
import { AButton } from "@/components/button/AButton";
import { XForm } from "@/components/form/XForm";
import { Flex, Image, Text, Card, CardBody, Badge, border } from "@chakra-ui/react";
import { Merchant } from "data-design/src/entity/Merchant.entity";
import { useState } from "react";

interface SalesApproveModalProps {
  merchant?: Merchant
  onConfirm?(): void
  onCancel?(): void
  setPG: (item: any) => void
  loading?: boolean
}

export function ConfirmSwitchPG(props: SalesApproveModalProps) {
  const [selected, setSelected] = useState<number | null>(null);
  return (
    <Flex
      px={"40px"}
      pt={"40px"}
      direction={'column'}
    >
        <Card
            padding={"0px"} 
            mb={"16px"}
        >
            <CardBody padding={"16px"}>
                <Flex 
                    width={"full"} 
                    direction={"row"} 
                    justify={"center"} 
                    gap={"16px"} 
                    alignItems={"center"}
                >
                    <Text 
                        color={"#555770"}
                        fontWeight={"semibold"}
                        fontSize={"17px"}
                    >
                        BANK MANDIRI
                    </Text>
                    <Text
                        fontWeight={"light"}
                        color={"#555770"}
                        fontSize={"12px"}
                    >
                        Switch to
                    </Text>
                    <Text 
                        color={"#555770"}
                        fontWeight={"semibold"}
                        fontSize={"17px"}
                    >
                        BRICK
                    </Text>
                </Flex>
            </CardBody>
        </Card>
        <Flex direction={"column"} gap={"4px"}>
            {/* <Flex direction={"row"} gap={"8px"} alignItems={"start"}>
                <Text fontWeight={"bold"} fontSize={"14px"} color={"#555770"}>To confirm, Type “LINKQU” in the box below</Text>
                <Text fontWeight={"bold"} fontSize={"14px"} color={"#FF3B3B"}>*</Text>
            </Flex> */}
            <XForm forms={[
                {
                label: 'To confirm, Type “LINKQU” in the box below',
                key: 'team_additional_fee',
                placeholder: 'Type "BANK MANDIRI" ...',
                type: 'number',
                isRequired: true,
                value: '',
                onChange: (value: string) => {
                    return
                }
                },
            ]}/>
            <Flex direction={"row"} gap={"4px"} mt={"4px"}>
                <svg width="16" height="13" viewBox="0 0 16 13" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M2.35259 12.75H13.6476C14.8026 12.75 15.5226 11.4975 14.9451 10.5L9.29759 0.742498C8.72009 -0.255002 7.28009 -0.255002 6.70259 0.742498L1.05509 10.5C0.477591 11.4975 1.19759 12.75 2.35259 12.75ZM8.00009 7.5C7.58759 7.5 7.25009 7.1625 7.25009 6.75V5.25C7.25009 4.8375 7.58759 4.5 8.00009 4.5C8.41259 4.5 8.75009 4.8375 8.75009 5.25V6.75C8.75009 7.1625 8.41259 7.5 8.00009 7.5ZM8.75009 10.5H7.25009V9H8.75009V10.5Z" fill="#FF6933" fillOpacity="0.7"/>
                </svg>
                <Text color={"#FF6933B2"} fontSize={"12px"}>switching to this PG will affect the  transactions merchant</Text>
            </Flex>
        </Flex>
    </Flex>
  );
}
