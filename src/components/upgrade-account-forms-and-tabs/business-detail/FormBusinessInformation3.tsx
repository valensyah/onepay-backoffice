import { Flex, Text } from "@chakra-ui/react";
import { Merchant } from "data-design/src/entity/Merchant.entity";
import { XForm } from "../../form/XForm";

interface FormBusinessInformation3Props {
  merchant?: Merchant
}

export function FormBusinessInformation3(props: FormBusinessInformation3Props) {
  return (
    <Flex 
      p={'8px 24px'}
      direction={'column'}
      gap={'6px'}>
      <Text
        fontWeight={600}>
        Business Information
      </Text>
      <XForm 
        type={'spec1'}
        gap={0}
        forms={[{
          label: 'Business Name',
          key: '',
          prefix: ':',
          type: 'constant',
          placeholder: 'Business Name',
          value: props.merchant?.merchant_legal_entity_detail[0]?.business_name ?? props.merchant?.merchant_personal_detail[0]?.business_name
        }, 
        // {
        //   label: 'Business Description',
        //   key: '',
        //   prefix: ':',
        //   type: 'constant',
        //   placeholder: 'Business Description',
        //   value: props.merchant?.description
        // }
        ]} />
    </Flex>
  );
}
