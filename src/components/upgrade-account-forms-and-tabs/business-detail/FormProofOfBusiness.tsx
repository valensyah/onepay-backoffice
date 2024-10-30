import { Flex, Text } from "@chakra-ui/react";
import { Merchant } from "data-design/src/entity/Merchant.entity";
import { XForm } from "../../form/XForm";

interface FormProofOfBusinessProps {
  merchant?: Merchant
}

export function FormProofOfBusiness(props: FormProofOfBusinessProps) {
  return (
    <Flex 
      p={'8px 24px'}
      direction={'column'}
      gap={'6px'}>
      <Text
        fontWeight={600}>
        Proof of Business
      </Text>
      <XForm 
        type={'spec1'}
        gap={0}
        forms={[{
          label: 'Website',
          key: '',
          prefix: ':',
          type: 'constant',
          value: props.merchant?.merchant_legal_entity_detail[0]?.website ?? props.merchant?.merchant_personal_detail[0]?.website,
          placeholder: 'Website'
        }]} />
    </Flex>
  );
}
