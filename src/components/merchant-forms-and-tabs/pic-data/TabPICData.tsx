import { Flex } from "@chakra-ui/react";
import { Merchant } from "data-design/src/entity/Merchant.entity";

interface PICDataProps {
  merchant?: Merchant
}

export function PICData(props: PICDataProps) {
  return (
    <Flex
      direction={'column'}
      gap={'16px'}>
      {/*  */}
    </Flex>
  );
}
