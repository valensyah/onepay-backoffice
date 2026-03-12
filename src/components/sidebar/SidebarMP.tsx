import { Flex, Image, Text } from "@chakra-ui/react";
import { useTokenCookie } from "cookies.util";
import { useState } from "react";
import { ItemSidebarMP } from "./ItemSidebarMP";
import { PARTNER_SIDEBAR_DATA, SidebarDataMP } from "./sidebarMP.data";
import { PartnerManagement } from "data-design/src/entity/PartnerManagement.entity";

export interface MainSidebarGroup {
  title: string;
  items: SidebarDataMP[];
}

interface SidebarProps {
  partner: PartnerManagement;
}

export function SidebarMP(props: SidebarProps) {
  const cookie = useTokenCookie();
  const [sidebar_data, setSidebarData] =
    useState<SidebarDataMP[]>(PARTNER_SIDEBAR_DATA);

  function logout() {
    cookie.removeToken();
    location.href = "/";
  }

  return (
    <Flex
      h={"100%"}
      minH={"100%"}
      maxH={"100%"}
      w={"245px"}
      bg={"#FFF"}
      boxShadow={"1px 1px 15px rgba(0, 0, 0, .04)"}
      direction={"column"}
    >
      <Flex>
        <Image
          m={"12px 24px"}
          w={"100px"}
          h={"45px"}
          objectPosition={"left"}
          objectFit={"contain"}
          src={"/logo.svg"}
        />
      </Flex>
      <Flex flex={1} direction={"column"} overflowY={"auto"}>
        {sidebar_data
          .map((isp: SidebarDataMP, j: number) => {
            const temp_isp = isp;
            return (
              <ItemSidebarMP
                key={j}
                level={0}
                data={temp_isp}
              />
            );
          })}
      </Flex>
      <Flex
        borderTop={"solid 1px rgba(0, 0, 0, .05)"}
        align={"center"}
        p={"16px 28px"}
        gap={"12px"}
      >
        <Flex
          w={"32px"}
          h={"32px"}
          bg={"#2394E5"}
          borderRadius={999}
          align={"center"}
          justify={"center"}
          color={"#FFF"}
          fontSize={".8em"}
          fontWeight={600}
        >
          <Text>{props.partner.name.slice(0, 2).toUpperCase()}</Text>
        </Flex>
        <Flex direction={"column"} flex={1}>
          <Text fontSize={".9em"}>{props.partner.name}</Text>
          <Text fontSize={".7em"}>{props.partner.type}</Text>
        </Flex>
        <Image
          cursor={"pointer"}
          onClick={logout}
          w={"24px"}
          h={"24px"}
          objectFit={"contain"}
          src={"/icons/icon-logout.svg"}
        />
      </Flex>
    </Flex>
  );
}
