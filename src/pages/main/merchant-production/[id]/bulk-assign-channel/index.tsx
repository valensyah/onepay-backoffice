import { PageStep } from "@/components/page-step/PageStep";
import { ShadowContainer } from "@/components/shadow-container/ShadowContainer";
import { TemplateAuth } from "@/template-auth";
import { Flex, Text, useDisclosure } from "@chakra-ui/react";

import { XInputSelect } from "@/components/form/input/XInputSelect";
import { useRouter } from "next/router";
import { KeyboardEvent, useEffect, useRef, useState } from "react";
import { generateGetServerSideProps, WithAdminPageProps } from "../../../../../../cookies.util";
import { Back } from "@/components/back/Back";
import { XFormLabel } from "@/components/form/XFormLabel";
import { XForm } from "@/components/form/XForm";
import SelectChannel from "@/components/select-channel";
import axios from "axios";
import { MasterPG } from "data-design/src/entity/MasterPG.entity";

export const getServerSideProps = generateGetServerSideProps("Saldo Merchant");

export interface Inputs {
  fee: string;
  additional_fee: string;
  base_system_fee: string;
  base_fee: string;
  aggregator_fee: string;
  aggregator_additional_fee: string;
  third_party_fee: string;
  third_party_additional_fee: string;
  egate_fee: string;
  egate_additional_fee: string;
  team_fee: string;
  team_additional_fee: string;
  partner_fee: string;
  partner_additional_fee: string;
}

export interface LabelValiue {
  label: string;
  value: string;
}

export default function (props: WithAdminPageProps) {
  const router = useRouter();
  const { id } = router.query;

  const [dataPg, setDataPg] = useState<LabelValiue[]>([]);
  const [selectedPg, setSelectedPg] = useState<LabelValiue>({
    label: "",
    value: "",
  });
  console.log("selectedPg: ", selectedPg, "====", dataPg);
  const [inputs, setInputs] = useState<Inputs>({
    fee: "0",
    additional_fee: "0",
    base_system_fee: "0",
    base_fee: "0",
    aggregator_fee: "0",
    aggregator_additional_fee: "0",
    third_party_fee: "0",
    third_party_additional_fee: "0",
    egate_fee: "0",
    egate_additional_fee: "0",
    team_fee: "0",
    team_additional_fee: "0",
    partner_fee: "0",
    partner_additional_fee: "0",
  });

  const onInputChange = (name: string, value: string) => {
    setInputs((prevState) => ({
      ...prevState,
      [name]: value,
    }));
  };

  async function getPG() {
    try {
      const response = await axios.get("/master-pg");
      setDataPg(response.data.map((el: MasterPG) => ({ label: el.name, value: el.id })));
    } catch (err: any) {
      alert(err.response.data.toString());
    }
  }

  useEffect(() => {
    getPG();
  }, []);

  return (
    <TemplateAuth admin={props.admin}>
      <Flex
        direction={"column"}
        gap={"20px"}
      >
        <PageStep
          items={[
            {
              label: "Merchant",
              href: "#",
            },
            {
              label: "Verified Merchant",
              href: `/main/merchant-production`,
            },
            {
              label: "Detail",
              href: `/main/merchant-production/${id}`,
            },
            {
              label: "Bulk Assign Cannel",
            },
          ]}
        />
        <Back />
        <Flex
          direction={"row"}
          gap={"20px"}
        >
          <ShadowContainer
            p={0}
            w={"70%"}
          >
            <Flex
              direction={"column"}
              p={"24px 24px"}
              gap={"16px"}
              w={"100%"}
            >
              <Flex
                direction={"column"}
                gap={"5px"}
                mb={5}
              >
                <Text
                  color={"#555770"}
                  fontSize={"20px"}
                  fontFamily={"Manrope"}
                  fontWeight={"800"}
                >
                  Bulk Assign Channel
                </Text>
                <Text
                  color={"#7E8587"}
                  fontSize={"14px"}
                  fontFamily={"Manrope"}
                  fontWeight={"300"}
                >
                  You are allowed to switch to another payment gateway
                </Text>
              </Flex>
              <Flex
                direction={"column"}
                gap={"10px"}
              >
                <Flex
                  direction={"column"}
                  gap={"5px"}
                >
                  <Text
                    color={"#7E8587"}
                    fontWeight={"500"}
                    fontSize={"15px"}
                    mb={1}
                  >
                    PG
                  </Text>
                  <XInputSelect
                    type={"dropdown"}
                    key={""}
                    onChange={(el) => {
                      if (el) {
                        const matchPg = dataPg.find((pg: LabelValiue) => pg.value === el);
                        setSelectedPg(matchPg);
                        console.log(matchPg);
                      } else {
                        setSelectedPg({ label: "", value: "" });
                      }
                    }}
                    placeholder={"Select PG..."}
                    style={{ width: "100%" }}
                    options={dataPg}
                  />
                </Flex>
                <Flex gap={"15px"}>
                  <XForm
                    gap={"8px"}
                    forms={[
                      {
                        label: "Harga Jual (IDR)",
                        key: "jual_idr",
                        placeholder: `Type amount ...`,
                        isRequired: true,
                        type: "text",
                        value: Number(inputs.fee.replace(/,/g, "")).toLocaleString(),
                        onChange: (value) => {
                          const numValue = parseFloat(value.replace(/,/g, ""));
                          onInputChange("fee", numValue < 1 || isNaN(numValue) ? "0" : numValue.toString());
                        },
                      },
                    ]}
                  />
                  <XForm
                    gap={"8px"}
                    forms={[
                      {
                        label: "Harga Jual (%)",
                        key: "jual_%",
                        placeholder: `Type amount ...`,
                        isRequired: true,
                        type: "text",
                        value: Number(inputs.additional_fee.replace(/,/g, "")).toLocaleString(),
                        onChange: (value) => {
                          const numValue = parseFloat(value.replace(/,/g, ""));
                          onInputChange("additional_fee", numValue < 1 || isNaN(numValue) ? "0" : numValue.toString());
                        },
                      },
                    ]}
                  />
                </Flex>
                <Flex gap={"15px"}>
                  <XForm
                    gap={"8px"}
                    forms={[
                      {
                        label: "Harga Dasar System",
                        key: "hds",
                        placeholder: `Type amount ...`,
                        isRequired: true,
                        type: "text",
                        value: Number(inputs.base_system_fee.replace(/,/g, "")).toLocaleString(),
                        onChange: (value) => {
                          const numValue = parseFloat(value.replace(/,/g, ""));
                          onInputChange("base_system_fee", numValue < 1 || isNaN(numValue) ? "0" : numValue.toString());
                        },
                      },
                    ]}
                  />
                  <XForm
                    gap={"8px"}
                    forms={[
                      {
                        label: "Harga Dasar",
                        key: "hd",
                        placeholder: `Type amount ...`,
                        isRequired: true,
                        type: "text",
                        value: Number(inputs.base_fee.replace(/,/g, "")).toLocaleString(),
                        onChange: (value) => {
                          const numValue = parseFloat(value.replace(/,/g, ""));
                          onInputChange("base_fee", numValue < 1 || isNaN(numValue) ? "0" : numValue.toString());
                        },
                      },
                    ]}
                  />
                </Flex>
                <Flex gap={"15px"}>
                  <XForm
                    gap={"8px"}
                    forms={[
                      {
                        label: "Fee Agregator(IDR)",
                        key: "fa_idr",
                        placeholder: `Type amount ...`,
                        isRequired: true,
                        type: "text",
                        value: Number(inputs.aggregator_fee.replace(/,/g, "")).toLocaleString(),
                        onChange: (value) => {
                          const numValue = parseFloat(value.replace(/,/g, ""));
                          onInputChange("aggregator_fee", numValue < 1 || isNaN(numValue) ? "0" : numValue.toString());
                        },
                      },
                    ]}
                  />
                  <XForm
                    gap={"8px"}
                    forms={[
                      {
                        label: "Fee Agregator(%)",
                        key: "fa_%",
                        placeholder: `Type amount ...`,
                        isRequired: true,
                        type: "text",
                        value: Number(inputs.aggregator_additional_fee.replace(/,/g, "")).toLocaleString(),
                        onChange: (value) => {
                          const numValue = parseFloat(value.replace(/,/g, ""));
                          onInputChange("aggregator_additional_fee", numValue < 1 || isNaN(numValue) ? "0" : numValue.toString());
                        },
                      },
                    ]}
                  />
                </Flex>
                <Flex
                  direction={"column"}
                  gap={"10px"}
                  mb={3}
                >
                  <Text
                    color={"#7E8587"}
                    fontWeight={"500"}
                    fontSize={"15px"}
                  >
                    Sharing Fee
                  </Text>
                </Flex>
                <Flex
                  justifyContent={"space-evenly"}
                  gap={"15px"}
                >
                  <XForm
                    gap={"8px"}
                    forms={[
                      {
                        label: "Thrid party Fixed (IDR)",
                        key: "tpa_idr",
                        placeholder: `Type amount ...`,
                        isRequired: true,
                        type: "text",
                        value: Number(inputs.third_party_fee.replace(/,/g, "")).toLocaleString(),
                        onChange: (value) => {
                          const numValue = parseFloat(value.replace(/,/g, ""));
                          onInputChange("third_party_fee", numValue < 1 || isNaN(numValue) ? "0" : numValue.toString());
                        },
                      },
                    ]}
                  />
                  <XForm
                    gap={"8px"}
                    forms={[
                      {
                        label: "Onepay Fixed (IDR)",
                        key: "of_idr",
                        placeholder: `Type amount ...`,
                        isRequired: true,
                        type: "text",
                        value: Number(inputs.egate_fee.replace(/,/g, "")).toLocaleString(),
                        onChange: (value) => {
                          const numValue = parseFloat(value.replace(/,/g, ""));
                          onInputChange("egate_fee", numValue < 1 || isNaN(numValue) ? "0" : numValue.toString());
                        },
                      },
                    ]}
                  />
                  <XForm
                    gap={"8px"}
                    forms={[
                      {
                        label: "Team Fixed (IDR)",
                        key: "tf_idr",
                        placeholder: `Type amount ...`,
                        isRequired: true,
                        type: "text",
                        value: Number(inputs.team_fee.replace(/,/g, "")).toLocaleString(),
                        onChange: (value) => {
                          const numValue = parseFloat(value.replace(/,/g, ""));
                          onInputChange("team_fee", numValue < 1 || isNaN(numValue) ? "0" : numValue.toString());
                        },
                      },
                    ]}
                  />
                  <XForm
                    gap={"8px"}
                    forms={[
                      {
                        label: "Partner Fixed (IDR)",
                        key: "pf_idr",
                        placeholder: `Type amount ...`,
                        isRequired: true,
                        type: "text",
                        value: Number(inputs.partner_fee.replace(/,/g, "")).toLocaleString(),
                        onChange: (value) => {
                          const numValue = parseFloat(value.replace(/,/g, ""));
                          onInputChange("partner_fee", numValue < 1 || isNaN(numValue) ? "0" : numValue.toString());
                        },
                      },
                    ]}
                  />
                </Flex>
                <Flex
                  justifyContent={"space-evenly"}
                  gap={"15px"}
                >
                  <XForm
                    gap={"8px"}
                    forms={[
                      {
                        label: "Thrid party additional(%)",
                        key: "tpa_%",
                        placeholder: `Type amount ...`,
                        isRequired: true,
                        type: "text",
                        value: Number(inputs.third_party_additional_fee.replace(/,/g, "")).toLocaleString(),
                        onChange: (value) => {
                          const numValue = parseFloat(value.replace(/,/g, ""));
                          onInputChange("third_party_additional_fee", numValue < 1 || isNaN(numValue) ? "0" : numValue.toString());
                        },
                      },
                    ]}
                  />
                  <XForm
                    gap={"8px"}
                    forms={[
                      {
                        label: "One Pay additional (%)",
                        key: "oa_%",
                        placeholder: `Type amount ...`,
                        isRequired: true,
                        type: "text",
                        value: Number(inputs.egate_additional_fee.replace(/,/g, "")).toLocaleString(),
                        onChange: (value) => {
                          const numValue = parseFloat(value.replace(/,/g, ""));
                          onInputChange("egate_additional_fee", numValue < 1 || isNaN(numValue) ? "0" : numValue.toString());
                        },
                      },
                    ]}
                  />
                  <XForm
                    gap={"8px"}
                    forms={[
                      {
                        label: "Team additional (%)",
                        key: "ta_%",
                        placeholder: `Type amount ...`,
                        isRequired: true,
                        type: "text",
                        value: Number(inputs.team_additional_fee.replace(/,/g, "")).toLocaleString(),
                        onChange: (value) => {
                          const numValue = parseFloat(value.replace(/,/g, ""));
                          onInputChange("team_additional_fee", numValue < 1 || isNaN(numValue) ? "0" : numValue.toString());
                        },
                      },
                    ]}
                  />
                  <XForm
                    gap={"8px"}
                    forms={[
                      {
                        label: "Partner additional (%)",
                        key: "pa_%",
                        placeholder: `Type amount ...`,
                        isRequired: true,
                        type: "text",
                        value: Number(inputs.partner_additional_fee.replace(/,/g, "")).toLocaleString(),
                        onChange: (value) => {
                          const numValue = parseFloat(value.replace(/,/g, ""));
                          onInputChange("partner_additional_fee", numValue < 1 || isNaN(numValue) ? "0" : numValue.toString());
                        },
                      },
                    ]}
                  />
                </Flex>
              </Flex>
            </Flex>
          </ShadowContainer>
          <ShadowContainer
            p={0}
            w={"30%"}
          >
            <SelectChannel
              data={inputs}
              selectedPg={selectedPg}
              merchantId={id}
            />
          </ShadowContainer>
        </Flex>
      </Flex>
    </TemplateAuth>
  );
}
