import { TemplateAuth } from "@/template-auth";
import { Flex, Text } from "@chakra-ui/react";
import { PageStep } from "@/components/page-step/PageStep";
import { ShadowContainer } from "@/components/shadow-container/ShadowContainer";
import {
  generateGetServerSideProps,
  WithAdminPageProps,
} from "../../../../cookies.util";
import { useState } from "react";
import { TabGeneral } from "@/components/tab-general/TabGeneral";

import ActivityCore from "@/components/activity-log/core";
import ActivityUser  from "@/components/activity-log/user";

export const getServerSideProps = generateGetServerSideProps("Activities Log");

enum ActivitesTabType {
  ACTIVITIES_USER = 'ACTIVITIES_USER',
  ACTIVITIES_CORE = 'ACTIVITIES_CORE',
}

export default function ActivitiesLog(props: WithAdminPageProps) {
  const [active_tab, setActiveTab] = useState<ActivitesTabType>(
    ActivitesTabType.ACTIVITIES_USER,
  );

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
            tabs={[
              {
                label: 'Activities User',
                key: ActivitesTabType.ACTIVITIES_USER,
              },
              {
                label: 'Activities Core',
                key: ActivitesTabType.ACTIVITIES_CORE,
              },
            ]}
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
