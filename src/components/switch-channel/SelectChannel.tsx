import type React from "react";
import { useEffect, useState } from "react";
import { Box, Text, Select, Tag, TagLabel, TagCloseButton, Button, Flex, Image, Grid, GridItem } from "@chakra-ui/react";
import { ModalInfo } from "../modal/ModalInfo";
import { AButton } from "../button/AButton";
import axios from "axios";

interface Channel {
  id: number;
  name: string;
  channel_code: string;
  status: string;
}

export default function SelectChannel() {
  const [excludedChannels, setExcludedChannels] = useState<string[]>([]);
  const [choosedChannels, setChoosedChannels] = useState<string[]>([]);
  let filteredExcludedChannels = excludedChannels.filter((ch) => !choosedChannels.includes(ch));
  let filteredChannels = excludedChannels.filter((ch) => choosedChannels.includes(ch));

  const handleRemoveChannel = (channel: string) => {
    setChoosedChannels((ch) => ch.filter((c) => c !== channel));
  };

  const handleAddChannel = (e: React.ChangeEvent<HTMLSelectElement>) => {
    if (excludedChannels.includes(e.target.value)) {
      setChoosedChannels((ch) => [...ch, e.target.value]);
    }
  };

  const getChannels = async () => {
    try {
      const params = {
        limit: 500,
        offset: 0,
      };
      const { data } = await axios.get("/multi-biller/channel", { params });
    } catch (error) {
      console.log(error);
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
      w={"full"}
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

          <Select
            placeholder="Type channel..."
            my={4}
            onChange={handleAddChannel}
            icon={<ChevronDownIcon />}
            value={""}
          >
            {filteredExcludedChannels.map((el) => (
              <option value={el}>{el}</option>
            ))}
          </Select>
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
            choosedChannels.map((channel) => (
              <Tag
                key={channel}
                size="md"
                outlineColor={"#2394E5"}
                borderRadius={"2.5px"}
                background={"transparent"}
                m={1}
                px={3}
              >
                <TagLabel color={"#000"}>{channel}</TagLabel>
                <TagCloseButton
                  color={"#2394E5"}
                  onClick={() => handleRemoveChannel(channel)}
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
          Include Count: {filteredChannels.length} Exclude Count: {filteredExcludedChannels.length}
        </Text>
        <ModalInfo
          mdWidth={"500"}
          headerBorder={true}
          trigger={<AButton width="100%">Confirm</AButton>}
          title="Add Cashback"
          titleColor={"#6E7191"}
          isFooter={true}
          footerContent="space-between"
          footerWidth="full"
          footerOkTitle="Confirm"
          // handleFooterOk={}
          footerCancelTitle="Cancel"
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
              You have assigned the OY! x Fintech PG with a pricing cheme:{" "}
            </Text>
            <Box
              borderWidth="1px"
              borderRadius="md"
              p={4}
              bg="gray.50"
              mb={4}
            >
              <Flex
                justify="space-between"
                mb={2}
              >
                <Text color="gray.600">Harga Jual</Text>
                <Text>1</Text>
              </Flex>

              <Flex
                justify="space-between"
                mb={2}
              >
                <Text color="gray.600">Harga Dasar</Text>
                <Text>2</Text>
              </Flex>

              <Flex
                justify="space-between"
                mb={4}
              >
                <Text color="gray.600">Harga Dasar System</Text>
                <Text>3</Text>
              </Flex>

              <Text
                color="#7E8587"
                mb={2}
                fontSize={"14px"}
                fontWeight={"500"}
              >
                Sharing Fee{" "}
                <Text
                  color={"#7E8587"}
                  fontWeight={"300"}
                >
                  (%)
                </Text>
              </Text>

              <Grid
                gridTemplateColumns={"1fr 1fr"}
                gridTemplateRows={"1fr"}
                justifyContent={"space-evenly"}
              >
                <GridItem justifyContent={"space-between"}>
                  <Flex justifyContent={"space-between"}>
                    <Text
                      color={"#7E8587"}
                      fontWeight={"300"}
                      fontSize={"14px"}
                    >
                      Third Party Fixed
                    </Text>
                    <Text
                      color={"#7E8587"}
                      fontWeight={"500"}
                      fontSize={"14px"}
                    >
                      0
                    </Text>
                  </Flex>
                </GridItem>
              </Grid>
            </Box>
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