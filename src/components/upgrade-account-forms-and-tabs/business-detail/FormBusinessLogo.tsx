import { Flex, Image, Text } from "@chakra-ui/react";
import { Merchant } from "data-design/src/entity/Merchant.entity";
import { XForm } from "../../form/XForm";

interface FormBusinessLogoProps {
  merchant?: Merchant
}

export function FormBusinessLogo(props: FormBusinessLogoProps) {
  return (
    <Flex 
      p={'8px 24px'}
      direction={'column'}
      gap={'6px'}>
      <Text
        fontWeight={600}>
        Business Logo
      </Text>
      <Image
        w={'128px'}
        h={'128px'}
        bg={'#EEE'}
        src={props.merchant?.logo}
        borderRadius={999} />
    </Flex>
  );
}
