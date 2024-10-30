import { Flex } from "@chakra-ui/react";
import { Merchant } from "data-design/src/entity/Merchant.entity";
import {FormPICInformation} from "@/components/upgrade-account-forms-and-tabs/basic-information/FormPicInformation";

interface TabBusinessOwnerProps {
  merchant?: Merchant
}

export function TabBusinessPIC(props: TabBusinessOwnerProps) {
  return (
    <Flex
      direction={'column'}
      gap={'16px'}>
      <FormPICInformation
        merchant={props.merchant} />
    </Flex>
  );
}
