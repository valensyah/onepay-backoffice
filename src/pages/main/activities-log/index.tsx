import { TemplateAuth } from "@/template-auth";
import { Flex, Text } from "@chakra-ui/react";
import { PageStep } from "@/components/page-step/PageStep";
import { ShadowContainer } from "@/components/shadow-container/ShadowContainer";
import {
  generateGetServerSideProps,
  WithAdminPageProps,
} from "../../../../cookies.util";
import { useEffect, useState } from "react";
import { TabGeneral } from "@/components/tab-general/TabGeneral";

import ActivityCore from "@/components/activity-log/core";
import ActivityUser from "@/components/activity-log/user";
import { RolePermission } from "data-design/src/entity/RolePermission.entity";

export const getServerSideProps = generateGetServerSideProps("activities-log");

enum ActivitesTabType {
  ACTIVITIES_USER = 'ACTIVITIES_USER',
  ACTIVITIES_CORE = 'ACTIVITIES_CORE',
}

class tabs {
  label!: string;
  key!: ActivitesTabType;
}

export default function ActivitiesLog(props: WithAdminPageProps) {
  const [active_tab, setActiveTab] = useState<ActivitesTabType>();

  const [tabList, setTabList] = useState<tabs[]>([]);

  useEffect(() => {
    const permissions =
      props.admin?.role?.list_role_permission?.map(
        (rp: RolePermission) => rp.permission?.label?.toLowerCase()
      ) || [];

    const tabs: tabs[] = [];

    if (permissions.includes("admin-log")) {
      tabs.push({
        label: "Activities User",
        key: ActivitesTabType.ACTIVITIES_USER,
      });
    }

    if (permissions.includes("core-log")) {
      tabs.push({
        label: "Activities Core",
        key: ActivitesTabType.ACTIVITIES_CORE,
      });
    }

    setTabList(tabs);

    if (tabs.length > 0) {
      setActiveTab(tabs[0].key);
    }
  }, [props.admin]);

  return (
    <TemplateAuth admin={props.admin}>
      <Flex direction={"column"} gap={"20px"}>
        <PageStep
          items={[
            {
              label: "Activities Log",
            },
          ]}
        />
        <Flex justify={"space-between"}>
          <Text fontSize={"1.9em"} fontWeight={900} color={"#555770"}>
            Activities Log
          </Text>
        </Flex>
        <ShadowContainer p={"12px"}>
          <Flex direction={"column"} w={"100%"} gap={"12px"}>
            <TabGeneral
              active={active_tab}
              onChange={setActiveTab}
              tabs={tabList}
            />
            {active_tab === ActivitesTabType.ACTIVITIES_USER
              ? (
                <ActivityUser />
              ) : (
                <ActivityCore />
              )
            }
          </Flex>
        </ShadowContainer>
      </Flex>
    </TemplateAuth>
  );
}
