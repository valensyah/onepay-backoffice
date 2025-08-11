import { Flex, Image, Text, useToast } from "@chakra-ui/react";
import axios from "axios";
import { Admin } from "data-design/src/entity/Admin.entity";
import { RolePermission } from "data-design/src/entity/RolePermission.entity";
import { useTokenCookie } from "cookies.util";
import { useEffect, useState } from "react";
import { ItemSidebar } from "./ItemSidebar";
import { NEW_SIDEBAR_DATA, SidebarData } from "./sidebar.data";
import { SummaryKYC } from "@/pages/main/kyc";
import {
  GroupChannel,
  MasterChannel,
} from "../../../data-design/src/entity/MasterChannel.entity";

export interface MainSidebarGroup {
  title: string;
  items: SidebarData[];
}

interface SidebarProps {
  admin: Admin;
}

export function Sidebar(props: SidebarProps) {
  const cookie = useTokenCookie();
  const toast = useToast();
  const list_permission: string[] = props.admin.role.list_role_permission.map(
    (rp: RolePermission) => rp.permission.label.toLowerCase(),
  );
  const [sidebar_data, setSidebarData] =
    useState<SidebarData[]>(NEW_SIDEBAR_DATA);
  const [kycBadge, setKycBadge] = useState<SummaryKYC>({
    needs_review: 0,
    declined: 0,
    approved: 0,
  });

  function logout() {
    cookie.removeToken();
    location.href = "/";
  }

  async function init() {
    try {
      setKycBadge((await axios.get("/summary/kyc")).data);
    } catch (err: any) {
      alert(err.response.data.toString());
    } finally {
    }
  }

  useEffect(() => {
    if (list_permission.includes("kyc")) {
      init();
    }
  }, []);

  async function getPaymentMethod() {
    const localStorageKey = "channel_list";
    const savedData = localStorage.getItem(localStorageKey);

    if (savedData) {
      const list_mc: MasterChannel[] = JSON.parse(savedData);
      updateSidebar(list_mc);
    } else {
      try {
        const response = await axios.get("/master-channel?type=menu");
        const list_mc: MasterChannel[] = response.data;

        localStorage.setItem(localStorageKey, JSON.stringify(list_mc));
        updateSidebar(list_mc);
      } catch (err: any) {
        toast({
          description: err.response.data.toString(),
          status: "error",
          duration: 5000,
          isClosable: true,
          position: "top",
        });
      }
    }
  }

  function updateSidebar(list_mc: MasterChannel[]) {
    setSidebarData(
      NEW_SIDEBAR_DATA.map((isp: SidebarData) => {
        if (isp.code?.includes("transaction")) {
          return {
            ...isp,
            children: [
              {
                label: "All",
                href: `/main/transaction?normal=1`,
              },
              ...list_mc.map((mc: MasterChannel) => ({
                label: mc.group
                  ? `${mc.name.toUpperCase()} - ${
                      mc.group === GroupChannel.VIRTUAL_ACCOUNT
                        ? "VA"
                        : mc.group.toUpperCase()
                    }`
                  : `${mc.name.toUpperCase()}`,
                href: `/main/transaction?type=${mc.id}`,
              })),
            ],
          };
        }
        return isp;
      }),
    );
  }

  useEffect(() => {
    getPaymentMethod();
  }, []);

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
          .filter(
            (isp: SidebarData) =>
              !isp.code || isp?.code?.some((c) => list_permission.includes(c)),
          )
          .map((isp: SidebarData, j: number) => {
            const temp_isp = isp;
            if (temp_isp.code?.includes("kyc")) {
              temp_isp.badge = kycBadge.needs_review.toString();
            }
            return (
              <ItemSidebar
                key={j}
                level={0}
                data={temp_isp}
                listPermission={list_permission}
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
          <Text>{props.admin.name.slice(0, 2).toUpperCase()}</Text>
        </Flex>
        <Flex direction={"column"} flex={1}>
          <Text fontSize={".9em"}>{props.admin.name}</Text>
          <Text fontSize={".7em"}>{props.admin.role.name}</Text>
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
