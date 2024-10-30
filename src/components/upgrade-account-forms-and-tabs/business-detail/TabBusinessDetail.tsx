import { Flex } from "@chakra-ui/react";
import { Merchant } from "data-design/src/entity/Merchant.entity";
import { FormBusinessAddress } from "./FormBusinessAddress";
import { FormBusinessInformation3 } from "./FormBusinessInformation3";
import { FormBusinessLogo } from "./FormBusinessLogo";
import { FormProofOfBusiness } from "./FormProofOfBusiness";

interface TabBusinessDetailProps {
  merchant?: Merchant
}

export function TabBusinessDetail(props: TabBusinessDetailProps) {
  return (
    <Flex
      direction={'column'}
      gap={'16px'}>
        <FormBusinessLogo
          merchant={props.merchant} />
        <FormBusinessInformation3
          merchant={props.merchant} />
        <FormBusinessAddress
          merchant={props.merchant} />
        <FormProofOfBusiness
          merchant={props.merchant} />
    </Flex>
  );
}
