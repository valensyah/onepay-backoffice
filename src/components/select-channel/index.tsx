import type React from "react";
import { useEffect, useState } from "react";
import { Box, Text, Select, Tag, TagLabel, TagCloseButton, Button, Flex, Image, Grid, GridItem, useToast } from "@chakra-ui/react";
import { ModalInfo, OnModalReady } from "../modal/ModalInfo";
import { AButton } from "../button/AButton";
import { Inputs } from "../../pages/main/merchant-production/[id]/bulk-assign-channel";
import { LabelValue } from "../../pages/main/merchant-production/[id]/bulk-assign-channel";
import { MasterChannel } from "data-design/src/entity/MasterChannel.entity";
import axios from "axios";
import { headers } from "next/dist/client/components/headers";
import { defaultErrorToastProps, defaultSuccessToastProps } from "@/util";
import { useRouter } from "next/router";
import { XInputSelect } from "../form/input/XInputSelect";

interface Props {
  data: Inputs;
  selectedPg: LabelValue;
  merchantId?: string;
  type: string;
  loading?: boolean;
}

enum TYPE {
  AMOUNT = "AMOUNT",
  TRANSFER = "TRANSFER",
  WITHDRAW = "WITHDRAW",
}

export default function SelectChannel({ data, selectedPg, merchantId, type, loading }: Props) {
  const toast = useToast();
  const router = useRouter();
  const [loadingSubmit, setLoadingSubmit] = useState<boolean>(loading || false);

  const [modal, setModal] = useState<OnModalReady | null>(null);
  const [excludedChannels, setExcludedChannels] = useState<MasterChannel[]>([]);
  const [choosedChannels, setChoosedChannels] = useState<MasterChannel[]>([]);
  let filteredExcludedChannels: MasterChannel[] =
    excludedChannels.length > 0 ? excludedChannels.filter((item1) => !choosedChannels.some((item2) => item2.name === item1.name)) : [];
  let filteredChannels: MasterChannel[] = excludedChannels.length > 0 ? excludedChannels.filter((item1) => choosedChannels.some((item2) => item2.name === item1.name)) : [];

  const handleRemoveChannel = (channel: string) => {
    setChoosedChannels((ch) => ch.filter((c: MasterChannel) => c.name !== channel));
  };

  const handleAddChannel = (e: string) => {
    if (excludedChannels.some((el: MasterChannel) => el.name === e)) {
      const matchData: any = excludedChannels.find((item1) => item1.name.includes(e));
      setChoosedChannels((prevChannels: MasterChannel[]) => [...prevChannels, matchData]);
    }
  };

  const handleSubmit = async () => {
    setLoadingSubmit(true);
    try {
      const exclude_channels = filteredChannels.length > 0 ? filteredChannels.map((el: MasterChannel) => el.channel_code) : [];
      const numberedData = Object.fromEntries(Object.entries(data).map(([key, value]) => [key, Number(value)]));
      const payload = {
        ...numberedData,
        pg_name: selectedPg.label,
        exclude_channels,
        merchant_id: Number(merchantId),
        base_system_fee_type: data.base_system_fee_type as TYPE,
        base_fee_type: data.base_fee_type as TYPE,
        type: TYPE[type as keyof typeof TYPE],
      };
      console.log(payload)

      const res = await axios.post(
        "/private-post-pra-disburse",
        {
          ...payload,
        },
        {
          headers: {
            hidden: "123456789",
          },
        }
      );
      toast({
        description: "Bulk Successfully created",
        ...defaultSuccessToastProps,
      });
      setTimeout(() => {
        router.push(`/main/merchant-production/${merchantId}`);
      }, 1500);
    } catch (error: any) {
      toast({
        description: error.response?.data?.toString() || "Error submit data",
        ...defaultErrorToastProps,
      });
    } finally {
      setLoadingSubmit(false);
    }
  };

  const getChannels = async () => {
    setLoadingSubmit(true);
    try {
      const params = {
        group: type,
        limit: 9999,
        offset: 0,
      };
      const { data } = await axios.get("/multi-biller/channel", { params });
      setExcludedChannels(data.data);
    } catch (error: any) {
      toast({
        description: error.response?.data?.toString() || "Error fetching channels",
        ...defaultErrorToastProps,
      });
    } finally {
      setLoadingSubmit(false);
    }
  };

  useEffect(() => {
    getChannels();
  }, []);

  return (
    <Flex
      direction={"column"}
      p={6}
      justifyContent={"space-between"}
    >
      <Flex
        direction={"column"}
        height={"100%"}
      >
        <Flex direction={"column"}>
          <Text
            fontWeight="medium"
            fontSize="lg"
            color="gray.700"
            mb={1}
          >
            Exclude Channel
          </Text>
          <Text
            fontSize="sm"
            color="gray.500"
          >
            Select channel(s) wish to exclude from the bulk assignment process
          </Text>

          <Flex
            direction={"column"}
            gap={"5px"}
            my={4}
          >
            <XInputSelect
              type={"dropdown"}
              key={""}
              onChange={(el) => handleAddChannel(el)}
              placeholder={"Exclude Channel..."}
              style={{ width: "100%" }}
              options={filteredExcludedChannels.map((el: MasterChannel) => { return { label: el.name, value: el.name } })}
            />
          </Flex>

          {/* <Select
            placeholder="Type channel..."
            my={4}
            onChange={handleAddChannel}
            icon={<ChevronDownIcon />}
            value={""}
          >
            {filteredExcludedChannels.map((el: MasterChannel) => (
              <option value={el.name}>{el.name}</option>
            ))}
          </Select> */}
        </Flex>
        <Flex
          flexWrap="wrap"
          gap={2}
          mb={4}
          h={choosedChannels.length == excludedChannels.length ? "100%" : "auto"}
          justifyContent={choosedChannels.length == excludedChannels.length ? "center" : "left"}
        >
          {choosedChannels.length > 0 &&
            filteredExcludedChannels.length != 0 &&
            choosedChannels.map((channel: MasterChannel) => (
              <Tag
                key={channel.name}
                size="md"
                outlineColor={"#2394E5"}
                borderRadius={"2.5px"}
                background={"transparent"}
                m={1}
                px={3}
              >
                <TagLabel color={"#000"}>{channel.name}</TagLabel>
                <TagCloseButton
                  color={"#2394E5"}
                  onClick={() => handleRemoveChannel(channel.name)}
                />
              </Tag>
            ))}
          {choosedChannels.length > 0 && filteredExcludedChannels.length == 0 && (
            <Flex
              direction={"column"}
              gap={3}
              w={"60%"}
              justifyContent={"center"}
              alignItems={"center"}
            >
              <Image
                position={"relative"}
                alignItems={"center"}
                justifyContent={"center"}
                w={"60%"}
                h={"60%"}
                src={"/icons/channel-full.svg"}
              />
              <Text
                textAlign={"center"}
                color={"#555770"}
                fontSize={"16px"}
                fontWeight={"500"}
              >
                You have activated all channels
              </Text>
            </Flex>
          )}
        </Flex>
      </Flex>

      <Flex
        direction={"column"}
        borderTopWidth="1px"
        borderStyle="dashed"
        borderColor={"blue.200"}
        pt={4}
        mt={8}
      >
        <Text
          fontSize="sm"
          color="gray.500"
          mb={4}
        >
          Include Count: {excludedChannels.length - choosedChannels.length} &nbsp;&nbsp;&nbsp; Exclude Count: {choosedChannels.length}
        </Text>
        <ModalInfo
          mdWidth={"650"}
          headerBorder={true}
          trigger={
            <AButton
              width="100%"
              isDisabled={selectedPg && selectedPg.label === "" || loadingSubmit}
              isLoading={loadingSubmit}
              loadingText="Processing..."
            >
              {loadingSubmit ? "Processing..." : "Confirm"}
            </AButton>
          }
          title="Add Cashback"
          titleColor={"#6E7191"}
          setOnModalReady={setModal}
          isFooter={true}
          footerContent="space-between"
          footerWidth="full"
          footerOkTitle="Yes, Continue Bulk"
          handleFooterOk={() => {
            handleSubmit();
            modal?.close();
          }}
          footerCancelTitle="Cancel"
          handleFooterCancel={() => {
            modal?.close();
          }}
          setThemePrimary={true}
          setThemeSecondary={true}
        >
          <Flex
            direction="column"
            gap="12px"
          >
            <Text
              color={"#555770"}
              fontWeight={"300"}
              fontSize={"18px"}
            >
              You have assigned the <b>{selectedPg.label}</b> PG with a pricing cheme:
            </Text>
            <Box
              borderWidth="1px"
              borderRadius="md"
              p={4}
              bg="gray.50"
              mb={4}
            >
              <Flex
                mb={2}
                color="#6E7191"
                gap={2}
                fontSize={"14px"}
                w={"100%"}
              >
                <Text
                  w={"30%"}
                  fontWeight={"300"}
                >
                  Harga Jual
                </Text>
                <Text
                  fontWeight={"700"}
                  textAlign={"left"}
                >
                  {data.fee}
                </Text>
                <Text
                  fontWeight={"300"}
                  textAlign={"left"}
                >
                  + {data.additional_fee}% (Additional Fee)
                </Text>
              </Flex>

              <Flex
                mb={2}
                gap={2}
                color="#6E7191"
                fontSize={"14px"}
                w={"100%"}
              >
                <Text
                  w={"30%"}
                  fontWeight={"300"}
                >
                  Harga Dasar
                </Text>
                <Text
                  fontWeight={"700"}
                  textAlign={"left"}
                >
                  {data.base_fee}
                </Text>
              </Flex>

              <Flex
                mb={2}
                gap={2}
                color="#6E7191"
                fontSize={"14px"}
                w={"100%"}
              >
                <Text
                  w={"30%"}
                  fontWeight={"300"}
                >
                  Harga Dasar System
                </Text>
                <Text
                  fontWeight={"700"}
                  textAlign={"left"}
                >
                  {data.base_system_fee}
                </Text>
              </Flex>

              <Flex
                mb={2}
                gap={2}
                color="#6E7191"
                fontSize={"14px"}
                w={"100%"}
              >
                <Text
                  w={"30%"}
                  fontWeight={"300"}
                >
                  Fee Agregator
                </Text>
                <Text
                  fontWeight={"700"}
                  textAlign={"left"}
                >
                  {data.aggregator_fee}
                </Text>
              </Flex>

              <Flex
                mb={2}
                gap={2}
                color="#6E7191"
                fontSize={"14px"}
                w={"100%"}
              >
                <Text
                  w={"30%"}
                  fontWeight={"300"}
                >
                  Fee Agregator (%)
                </Text>
                <Text
                  fontWeight={"700"}
                  textAlign={"left"}
                >
                  {data.aggregator_additional_fee}%
                </Text>
              </Flex>

              <Flex
                color="#7E8587"
                mb={2}
                fontSize={"14px"}
                fontWeight={"700"}
              >
                Sharing Fee{" "}
                <Text
                  color={"#7E8587"}
                  fontWeight={"300"}
                >
                  (%)
                </Text>
              </Flex>

              <Flex
                direction={"column"}
                w={"100%"}
              >
                <Flex gap={2}>
                  <Flex
                    mb={2}
                    gap={"55px"}
                    color="#6E7191"
                    fontSize={"14px"}
                    w={"50%"}
                    direction={"row"}
                  >
                    <Text
                      fontWeight={"300"}
                      w={"43.5%"}
                    >
                      Third Party Fixed
                    </Text>
                    <Text fontWeight={"700"}>{data.third_party_fee}</Text>
                  </Flex>
                  <Flex
                    mb={2}
                    gap={"55px"}
                    color="#6E7191"
                    fontSize={"14px"}
                    w={"50%"}
                  >
                    <Text
                      fontWeight={"300"}
                      w={"50%"}
                    >
                      Third Party Additional
                    </Text>
                    <Text fontWeight={"700"}>{data.third_party_additional_fee}</Text>
                  </Flex>
                </Flex>
                <Flex gap={2}>
                  <Flex
                    mb={2}
                    gap={"55px"}
                    color="#6E7191"
                    fontSize={"14px"}
                    w={"50%"}
                    direction={"row"}
                  >
                    <Text
                      fontWeight={"300"}
                      w={"43.5%"}
                    >
                      Onepay Fixed
                    </Text>
                    <Text fontWeight={"700"}>{data.company_fee}</Text>
                  </Flex>
                  <Flex
                    mb={2}
                    gap={"55px"}
                    color="#6E7191"
                    fontSize={"14px"}
                    w={"50%"}
                  >
                    <Text
                      fontWeight={"300"}
                      w={"50%"}
                    >
                      Onepay Additional
                    </Text>
                    <Text fontWeight={"700"}>{data.company_additional_fee}</Text>
                  </Flex>
                </Flex>
                <Flex gap={2}>
                  <Flex
                    mb={2}
                    gap={"55px"}
                    color="#6E7191"
                    fontSize={"14px"}
                    w={"50%"}
                    direction={"row"}
                  >
                    <Text
                      fontWeight={"300"}
                      w={"43.5%"}
                    >
                      Team Fixed
                    </Text>
                    <Text fontWeight={"700"}>{data.team_fee}</Text>
                  </Flex>
                  <Flex
                    mb={2}
                    gap={"55px"}
                    color="#6E7191"
                    fontSize={"14px"}
                    w={"50%"}
                  >
                    <Text
                      fontWeight={"300"}
                      w={"50%"}
                    >
                      Team Additional
                    </Text>
                    <Text fontWeight={"700"}>{data.team_additional_fee}</Text>
                  </Flex>
                </Flex>
                <Flex gap={2}>
                  <Flex
                    mb={2}
                    gap={"55px"}
                    color="#6E7191"
                    fontSize={"14px"}
                    w={"50%"}
                    direction={"row"}
                  >
                    <Text
                      fontWeight={"300"}
                      w={"43.5%"}
                    >
                      Partner Fixed
                    </Text>
                    <Text fontWeight={"700"}>{data.partner_fee}</Text>
                  </Flex>
                  <Flex
                    mb={2}
                    gap={"55px"}
                    color="#6E7191"
                    fontSize={"14px"}
                    w={"50%"}
                  >
                    <Text
                      fontWeight={"300"}
                      w={"50%"}
                    >
                      Partner Additional
                    </Text>
                    <Text fontWeight={"700"}>{data.partner_additional_fee}</Text>
                  </Flex>
                </Flex>
              </Flex>
            </Box>
            <Text
              color={"#7E8587"}
              fontSize={"18px"}
            >
              Are you sure you want to assign this channel?
            </Text>
          </Flex>
        </ModalInfo>
      </Flex>
    </Flex>
  );
}

// Custom chevron down icon to match the design
function ChevronDownIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 20 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M5 7.5L10 12.5L15 7.5"
        stroke="#718096"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
