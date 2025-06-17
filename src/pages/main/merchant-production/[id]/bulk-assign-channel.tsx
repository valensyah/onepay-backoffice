import { PageStep } from "@/components/page-step/PageStep";
import { ShadowContainer } from "@/components/shadow-container/ShadowContainer";
import { TemplateAuth } from "@/template-auth";
import { Flex, Text, useDisclosure } from "@chakra-ui/react";

import { XInputSelect } from "@/components/form/input/XInputSelect";
import { useRouter } from "next/router";
import { KeyboardEvent, useCallback, useEffect, useRef, useState } from "react";
import { generateGetServerSideProps, WithAdminPageProps } from '../../../../../cookies.util';
import { Back } from "@/components/back/Back";
import { XFormLabel } from "@/components/form/XFormLabel";
import { XForm } from "@/components/form/XForm";
import SelectChannel from "@/components/switch-channel/SelectChannel";
import axios from "axios";
import { MasterPG } from "data-design/src/entity/MasterPG.entity";

export const getServerSideProps = generateGetServerSideProps("Saldo Merchant");

interface Inputs {
    hargaJualIdr: string;
    hargaJualPercent: string;
    hargaDasarSystem: string;
    hargaDasar: string;
    feeAggregatorIdr: string;
    feeAggregatorPercent: string;
    thirdPartyFixed: string;
    thirdPartyAdditional: string;
    onePayFixed: string;
    onePayAdditional: string;
    teamFixed: string;
    teamAdditional: string;
    partnerFixed: string;
    partnerAdditional: string;
}

export default function (props: WithAdminPageProps) {
    const router = useRouter();
    const { id } = router.query;
    const [loadPgOptions, setLoadPgOptions] = useState<boolean>(false)
    
    const [dataPg, setDataPg] = useState<MasterPG[]>([]);
    const [inputs, setInputs] = useState<Inputs>({
        hargaJualIdr: "",
        hargaJualPercent: "",
        hargaDasarSystem: "",
        hargaDasar: "",
        feeAggregatorIdr: "",
        feeAggregatorPercent: "",
        thirdPartyFixed: "",
        thirdPartyAdditional: "",
        onePayFixed: "",
        onePayAdditional: "",
        teamFixed: "",
        teamAdditional: "",
        partnerFixed: "",
        partnerAdditional: "",
    });
    const infoModal = useDisclosure();
    const onInputChange = (name: string, value: string) => {
        setInputs((prevState) => ({
            ...prevState,
            [name]: value,
        }));
    };

    const getListPG = useCallback(() => {
        setLoadPgOptions(true)
        axios.get<MasterPG[]>('/master-pg').then((res) => {
            setDataPg(res.data)
        }).finally(() => {
            setLoadPgOptions(false)
        })
    }, [])

    useEffect(() => {
        getListPG()
    }, [getListPG])

    const optionsDataPg = dataPg.map((item) => {
        return {
            label: item.name,
            value: item.id,
        }
    })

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
                                        placeholder={"Select PG..."}
                                        style={{ width: "100%" }}
                                        options={optionsDataPg}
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
                                                value: Number(inputs.hargaJualIdr.replace(/,/g, "")).toLocaleString(),
                                                onChange: (value) => {
                                                    const numValue = parseFloat(value.replace(/,/g, ""));
                                                    onInputChange("hargaJualIdr", numValue < 1 || isNaN(numValue) ? "0" : numValue.toString());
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
                                                value: Number(inputs.hargaJualPercent.replace(/,/g, "")).toLocaleString(),
                                                onChange: (value) => {
                                                    const numValue = parseFloat(value.replace(/,/g, ""));
                                                    onInputChange("hargaJualPercent", numValue < 1 || isNaN(numValue) ? "0" : numValue.toString());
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
                                                value: Number(inputs.hargaDasarSystem.replace(/,/g, "")).toLocaleString(),
                                                onChange: (value) => {
                                                    const numValue = parseFloat(value.replace(/,/g, ""));
                                                    onInputChange("hargaDasarSystem", numValue < 1 || isNaN(numValue) ? "0" : numValue.toString());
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
                                                value: Number(inputs.hargaDasar.replace(/,/g, "")).toLocaleString(),
                                                onChange: (value) => {
                                                    const numValue = parseFloat(value.replace(/,/g, ""));
                                                    onInputChange("hargaDasar", numValue < 1 || isNaN(numValue) ? "0" : numValue.toString());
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
                                                value: Number(inputs.feeAggregatorIdr.replace(/,/g, "")).toLocaleString(),
                                                onChange: (value) => {
                                                    const numValue = parseFloat(value.replace(/,/g, ""));
                                                    onInputChange("feeAggregatorIdr", numValue < 1 || isNaN(numValue) ? "0" : numValue.toString());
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
                                                value: Number(inputs.feeAggregatorPercent.replace(/,/g, "")).toLocaleString(),
                                                onChange: (value) => {
                                                    const numValue = parseFloat(value.replace(/,/g, ""));
                                                    onInputChange("feeAggregatorPercent", numValue < 1 || isNaN(numValue) ? "0" : numValue.toString());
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
                                                value: Number(inputs.thirdPartyFixed.replace(/,/g, "")).toLocaleString(),
                                                onChange: (value) => {
                                                    const numValue = parseFloat(value.replace(/,/g, ""));
                                                    onInputChange("thirdPartyFixed", numValue < 1 || isNaN(numValue) ? "0" : numValue.toString());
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
                                                value: Number(inputs.onePayFixed.replace(/,/g, "")).toLocaleString(),
                                                onChange: (value) => {
                                                    const numValue = parseFloat(value.replace(/,/g, ""));
                                                    onInputChange("onePayFixed", numValue < 1 || isNaN(numValue) ? "0" : numValue.toString());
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
                                                value: Number(inputs.teamFixed.replace(/,/g, "")).toLocaleString(),
                                                onChange: (value) => {
                                                    const numValue = parseFloat(value.replace(/,/g, ""));
                                                    onInputChange("teamFixed", numValue < 1 || isNaN(numValue) ? "0" : numValue.toString());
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
                                                value: Number(inputs.partnerFixed.replace(/,/g, "")).toLocaleString(),
                                                onChange: (value) => {
                                                    const numValue = parseFloat(value.replace(/,/g, ""));
                                                    onInputChange("partnerFixed", numValue < 1 || isNaN(numValue) ? "0" : numValue.toString());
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
                                                value: Number(inputs.partnerAdditional.replace(/,/g, "")).toLocaleString(),
                                                onChange: (value) => {
                                                    const numValue = parseFloat(value.replace(/,/g, ""));
                                                    onInputChange("partnerAdditional", numValue < 1 || isNaN(numValue) ? "0" : numValue.toString());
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
                                                value: Number(inputs.onePayAdditional.replace(/,/g, "")).toLocaleString(),
                                                onChange: (value) => {
                                                    const numValue = parseFloat(value.replace(/,/g, ""));
                                                    onInputChange("onePayAdditional", numValue < 1 || isNaN(numValue) ? "0" : numValue.toString());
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
                                                value: Number(inputs.teamAdditional.replace(/,/g, "")).toLocaleString(),
                                                onChange: (value) => {
                                                    const numValue = parseFloat(value.replace(/,/g, ""));
                                                    onInputChange("teamAdditional", numValue < 1 || isNaN(numValue) ? "0" : numValue.toString());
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
                                                value: Number(inputs.partnerAdditional.replace(/,/g, "")).toLocaleString(),
                                                onChange: (value) => {
                                                    const numValue = parseFloat(value.replace(/,/g, ""));
                                                    onInputChange("partnerAdditional", numValue < 1 || isNaN(numValue) ? "0" : numValue.toString());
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
                        <SelectChannel />
                    </ShadowContainer>
                </Flex>
            </Flex>
        </TemplateAuth>
    );
}

function setLoadPgOptions(arg0: boolean) {
    throw new Error("Function not implemented.");
}
