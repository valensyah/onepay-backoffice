import { Flex } from "@chakra-ui/react";
import { Merchant } from "data-design/src/entity/Merchant.entity";
import { FormAccountInformation } from "./FormAccountInformation";
import { FormBusinessInformation } from "./FormBusinessInformation";
import { FormBusinessInformation2 } from "./FormBusinessInformation2";

interface TabBasicInformationProps {
  merchant?: Merchant
}

export function TabBasicInformation(props: TabBasicInformationProps) {
  return (
    <Flex
      direction={'column'}
      gap={'16px'}>
      <FormAccountInformation
        merchant={props.merchant} />
      {<FormBusinessInformation
        merchant={props.merchant} /> }
       <FormBusinessInformation2
        merchant={props.merchant} />
    </Flex>
  );
}
