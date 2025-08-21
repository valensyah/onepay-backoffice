import { PageStep } from "@/components/page-step/PageStep";
import { ShadowContainer } from "@/components/shadow-container/ShadowContainer";
import { TemplateAuth } from "@/template-auth";
import { Flex, Text, useToast } from "@chakra-ui/react";

import { XInputSelect } from "@/components/form/input/XInputSelect";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import { generateGetServerSideProps, WithAdminPageProps } from "../../../../../cookies.util";
import { Back } from "@/components/back/Back";
import { XForm } from "@/components/form/XForm";
import SelectChannel from "@/components/select-channel";
import axios from "axios";
import { MasterPG } from "data-design/src/entity/MasterPG.entity";
import { useSearchParams } from "next/navigation";
import { defaultErrorToastProps } from "@/util";

export const getServerSideProps = generateGetServerSideProps("merchant-verified");

// Helper functions for number formatting
function ParseFloat(str: string) {
  str = str.replace(/[^\d.]+/g, "").replace(/(\.\d*?[1-9])0*$/, '$1');
  const decimalIndex = str.indexOf(".");
  str = str.slice(0, decimalIndex + 6);
  str = str.replace(/(\.\d*?[1-9])0*$/, '$1');
  if (isNaN(parseFloat(str)) || parseFloat(str) < 0) {
    return "0";
  } else {
    return str;
  }
}

function formatNumber(data: string | number) {
  const value = Number(String(data).replace(/[^\d.]/g, ''));
  return (value < 0) ? "0" : value.toLocaleString();
}

function dynamicFormatValue(amount: number | string, type: string) {
  if (type == 'AMOUNT') {
    return formatNumber(amount)
  } else {
    return ParseFloat(String(amount))
  }
}

export interface Inputs {
  fee: number;
  additional_fee: number;
  base_system_fee: number;
  base_fee: number;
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
  base_system_fee_type: string;
  base_fee_type: string;
}

export interface LabelValue {
  label: string;
  value: string;
}

export default function (props: WithAdminPageProps) {
  const router = useRouter();
  const { id } = router.query;
  const params: any = useSearchParams();
  const toast = useToast();

  const [dataPg, setDataPg] = useState<LabelValue[]>([]);
  const [selectedPg, setSelectedPg] = useState<LabelValue>({
    label: "",
    value: "",
  });

  const [inputs, setInputs] = useState<Inputs>({
    fee: 0,
    additional_fee: 0,
    base_system_fee: 0,
    base_fee: 0,
    aggregator_fee: 0,
    aggregator_additional_fee: 0,
    third_party_fee: 0,
    third_party_additional_fee: 0,
    company_fee: 0,
    company_additional_fee: 0,
    team_fee: 0,
    team_additional_fee: 0,
    partner_fee: 0,
    partner_additional_fee: 0,
    base_system_fee_type: "AMOUNT",
    base_fee_type: "AMOUNT",
  });

  const onInputChange = (name: string, value: any) => {
    setInputs((prevState) => ({
      ...prevState,
      [name]: value,
    }));
  };

  async function getPG() {
    try {
      const response = await axios.get("/master-pg/filter");
      console.log("Response data from /master-pg/filter:", response.data); // Debugging log

      // Validate and map data
      const pgData = response.data.data.map((el: MasterPG) => {
        if (!el.name || !el.id) {
          console.error("Invalid data format:", el); // Log invalid data
          return null;
        }
        return { label: el.name, value: el.id };
      }).filter(Boolean); // Remove null values

      setDataPg(pgData);
    } catch (err: any) {
      console.error("Error fetching payment gateways:", err); // Log error details
      toast({
        description: err.response?.data?.toString() || "Error fetching payment gateways",
        ...defaultErrorToastProps,
      });
    }
  }

  useEffect(() => {
    getPG();
  }, []);
  console.log(params.get("type"))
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
              label: "Bulk Assign Channel",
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
                        const matchPg = dataPg.find((pg: LabelValue) => pg.value === el);
                        setSelectedPg(matchPg || { label: "", value: "" });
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
                        type: "number",
                        value: inputs.fee != 0 ? formatNumber(inputs.fee) : 0,
                        onChange: (value) => {
                          onInputChange("fee", value);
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
                        type: "number",
                        value: inputs.additional_fee,
                        onChange: (value) => {
                          const numValue = parseFloat(value.replace(/,/g, ""));
                          if (numValue > 100) {
                            toast({
                              title: "Input Error",
                              description: "The maximum allowed value is 100%.",
                              status: "error",
                              duration: 4000,
                              isClosable: true,
                              position: "top",
                            });
                            onInputChange('additional_fee', 100)
                            return;
                          }
                          onInputChange("additional_fee", numValue < 1 || isNaN(numValue) ? 0 : numValue);
                        },
                      },
                    ]}
                  />
                </Flex>
                <Flex gap={"15px"}>
                  <Flex w={'50%'} direction={'row'} align={'end'} gap={'12px'}>
                    <XForm w={'70%'} gap={'8px'} forms={[
                      {
                        label: 'Harga Dasar System',
                        key: 'base_system_fee',
                        placeholder: inputs.base_system_fee_type == 'AMOUNT' ? 'Type amount ...' : 'Type percentage ...',
                        type: 'number',
                        isRequired: true,
                        value: dynamicFormatValue(inputs.base_system_fee, inputs.base_system_fee_type),
                        onChange: (value) => {
                          if (inputs.base_system_fee_type == 'AMOUNT') {
                            onInputChange('base_system_fee', value)
                          } else {
                            const numValue = parseFloat(value.replace(/,/g, ''));
                            if (numValue > 100) {
                              toast({
                                title: "Input Error",
                                description: "The maximum allowed value is 100%.",
                                status: "error",
                                duration: 4000,
                                isClosable: true,
                                position: "top",
                              });
                              onInputChange('base_system_fee', 100)
                              return;
                            }

                            onInputChange('base_system_fee', value)
                          }
                        }
                      },
                    ]} />
                    <XForm w={'30%'} gap={'8px'} forms={[
                      {
                        key: 'base_system_fee_type',
                        type: 'dropdown',
                        value: inputs.base_system_fee_type,
                        isClearable: false,
                        options: [
                          { label: 'AMOUNT', value: 'AMOUNT' },
                          { label: 'PERCENT', value: 'PERCENT' },
                        ],
                        onChange(base_system_fee_type: any) {
                          onInputChange('base_system_fee', 0)
                          onInputChange('base_system_fee_type', base_system_fee_type)
                        }
                      },
                    ]} />
                  </Flex>
                  <Flex w={'50%'} direction={'row'} align={'end'} gap={'12px'}>
                    <XForm
                      gap={"8px"}
                      forms={[
                        {
                          label: "Harga Dasar",
                          key: "hd",
                          placeholder: inputs.base_fee_type == 'AMOUNT' ? 'Type amount ...' : 'Type percentage ...',
                          isRequired: true,
                          type: "number",
                          value: dynamicFormatValue(inputs.base_fee, inputs.base_fee_type),
                          onChange: (value) => {
                            if (inputs.base_fee_type == 'AMOUNT') {
                              onInputChange('base_fee', value)
                            } else {
                              const numValue = parseFloat(value.replace(/,/g, ''));
                              if (numValue > 100) {
                                toast({
                                  title: "Input Error",
                                  description: "The maximum allowed value is 100%.",
                                  status: "error",
                                  duration: 4000,
                                  isClosable: true,
                                  position: "top",
                                });
                                onInputChange('base_fee', 100)
                                return;
                              }

                              onInputChange('base_fee', value)
                            }
                          },
                        },
                      ]}
                    />
                    <XForm w={'30%'} gap={'8px'} forms={[
                      {
                        key: 'base_system_fee_type',
                        type: 'dropdown',
                        value: inputs.base_fee_type,
                        isClearable: false,
                        options: [
                          { label: 'AMOUNT', value: 'AMOUNT' },
                          { label: 'PERCENT', value: 'PERCENT' },
                        ],
                        onChange(base_fee_type: any) {
                          onInputChange('base_fee', 0)
                          onInputChange('base_fee_type', base_fee_type)
                        }
                      },
                    ]} />
                  </Flex>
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
                        type: "number",
                        value: inputs.aggregator_fee != 0 ? formatNumber(inputs.aggregator_fee) : 0,
                        onChange: (value) => {
                          onInputChange("aggregator_fee", value);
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
                        type: "number",
                        value: inputs.aggregator_additional_fee,
                        onChange: (value) => {
                          const numValue = parseFloat(value.replace(/,/g, ""));
                          if (numValue > 100) {
                            toast({
                              title: "Input Error",
                              description: "The maximum allowed value is 100%.",
                              status: "error",
                              duration: 4000,
                              isClosable: true,
                              position: "top",
                            });
                            onInputChange('aggregator_additional_fee', 100)
                            return;
                          }
                          onInputChange("aggregator_additional_fee", numValue < 1 || isNaN(numValue) ? 0 : numValue);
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
                        label: "Third party Fixed (%)",
                        key: "tpa_idr",
                        placeholder: `Type percentage ...`,
                        isRequired: true,
                        type: "number",
                        value: inputs.third_party_fee,
                        onChange: (value) => {
                          const numValue = parseFloat(value.replace(/,/g, ""));
                          if (numValue > 100) {
                            toast({
                              title: "Input Error",
                              description: "The maximum allowed value is 100%.",
                              status: "error",
                              duration: 4000,
                              isClosable: true,
                              position: "top",
                            });
                            onInputChange('third_party_fee', 100)
                            return;
                          }
                          onInputChange("third_party_fee", numValue < 1 || isNaN(numValue) ? 0 : numValue);
                        },
                      },
                    ]}
                  />
                  <XForm
                    gap={"8px"}
                    forms={[
                      {
                        label: "Onepay Fixed (%)",
                        key: "of_idr",
                        placeholder: `Type percentage ...`,
                        isRequired: true,
                        type: "number",
                        value: inputs.company_fee,
                        onChange: (value) => {
                          const numValue = parseFloat(value.replace(/,/g, ""));
                          if (numValue > 100) {
                            toast({
                              title: "Input Error",
                              description: "The maximum allowed value is 100%.",
                              status: "error",
                              duration: 4000,
                              isClosable: true,
                              position: "top",
                            });
                            onInputChange('company_fee', 100)
                            return;
                          }
                          onInputChange("company_fee", numValue < 1 || isNaN(numValue) ? 0 : numValue);
                        },
                      },
                    ]}
                  />
                  <XForm
                    gap={"8px"}
                    forms={[
                      {
                        label: "Team Fixed (%)",
                        key: "tf_idr",
                        placeholder: `Type percentage ...`,
                        isRequired: true,
                        type: "number",
                        value: inputs.team_fee,
                        onChange: (value) => {
                          const numValue = parseFloat(value.replace(/,/g, ""));
                          if (numValue > 100) {
                            toast({
                              title: "Input Error",
                              description: "The maximum allowed value is 100%.",
                              status: "error",
                              duration: 4000,
                              isClosable: true,
                              position: "top",
                            });
                            onInputChange('team_fee', 100)
                            return;
                          }
                          onInputChange("team_fee", numValue < 1 || isNaN(numValue) ? 0 : numValue);
                        },
                      },
                    ]}
                  />
                  <XForm
                    gap={"8px"}
                    forms={[
                      {
                        label: "Partner Fixed (%)",
                        key: "pf_idr",
                        placeholder: `Type percentage ...`,
                        isRequired: true,
                        type: "number",
                        value: inputs.partner_fee,
                        onChange: (value) => {
                          const numValue = parseFloat(value.replace(/,/g, ""));
                          if (numValue > 100) {
                            toast({
                              title: "Input Error",
                              description: "The maximum allowed value is 100%.",
                              status: "error",
                              duration: 4000,
                              isClosable: true,
                              position: "top",
                            });
                            onInputChange('partner_fee', 100)
                            return;
                          }
                          onInputChange("partner_fee", numValue < 1 || isNaN(numValue) ? 0 : numValue);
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
                        label: "Third party additional(%)",
                        key: "tpa_%",
                        placeholder: `Type amount ...`,
                        isRequired: true,
                        type: "number",
                        value: inputs.third_party_additional_fee,
                        onChange: (value) => {
                          const numValue = parseFloat(value.replace(/,/g, ""));
                          if (numValue > 100) {
                            toast({
                              title: "Input Error",
                              description: "The maximum allowed value is 100%.",
                              status: "error",
                              duration: 4000,
                              isClosable: true,
                              position: "top",
                            });
                            onInputChange('third_party_additional_fee', 100)
                            return;
                          }
                          onInputChange("third_party_additional_fee", numValue < 1 || isNaN(numValue) ? 0 : numValue);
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
                        type: "number",
                        value: inputs.company_additional_fee,
                        onChange: (value) => {
                          const numValue = parseFloat(value.replace(/,/g, ""));
                          if (numValue > 100) {
                            toast({
                              title: "Input Error",
                              description: "The maximum allowed value is 100%.",
                              status: "error",
                              duration: 4000,
                              isClosable: true,
                              position: "top",
                            });
                            onInputChange('company_additional_fee', 100)
                            return;
                          }
                          onInputChange("company_additional_fee", numValue < 1 || isNaN(numValue) ? 0 : numValue);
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
                        type: "number",
                        value: inputs.team_additional_fee,
                        onChange: (value) => {
                          const numValue = parseFloat(value.replace(/,/g, ""));
                          if (numValue > 100) {
                            toast({
                              title: "Input Error",
                              description: "The maximum allowed value is 100%.",
                              status: "error",
                              duration: 4000,
                              isClosable: true,
                              position: "top",
                            });
                            onInputChange('team_additional_fee', 100)
                            return;
                          }
                          onInputChange("team_additional_fee", numValue < 1 || isNaN(numValue) ? 0 : numValue);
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
                        type: "number",
                        value: inputs.partner_additional_fee,
                        onChange: (value) => {
                          const numValue = parseFloat(value.replace(/,/g, ""));
                          if (numValue > 100) {
                            toast({
                              title: "Input Error",
                              description: "The maximum allowed value is 100%.",
                              status: "error",
                              duration: 4000,
                              isClosable: true,
                              position: "top",
                            });
                            onInputChange('partner_additional_fee', 100)
                            return;
                          }
                          onInputChange("partner_additional_fee", numValue < 1 || isNaN(numValue) ? 0 : numValue);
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
              merchantId={id as string}
              type={params.get("type")}
              loading={false}
            />
          </ShadowContainer>
        </Flex>
      </Flex>
    </TemplateAuth>
  );
}
