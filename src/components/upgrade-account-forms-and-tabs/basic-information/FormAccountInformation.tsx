import { Flex, Text } from "@chakra-ui/react";
import { Merchant } from "data-design/src/entity/Merchant.entity";
import { XForm } from "../../form/XForm";

interface FormAccountInformationProps {
  merchant?: Merchant
}

export function FormAccountInformation(props: FormAccountInformationProps) {
  return (
    <Flex
      p={'8px 24px'}
      direction={'column'}
      gap={'6px'}>
      <Text
        fontWeight={600}>
        Account Information
      </Text>
      <XForm
        type={'spec1'}
        gap={0}
        forms={[{
          label: 'Email',
          key: '',
          prefix: ':',
          type: 'constant',
          value: props.merchant?.email,
          placeholder: 'Email'
        }, {
          label: 'Phone Number',
          key: '',
          prefix: ':',
          type: 'constant',
          placeholder: 'Phone Number',
          value: props.merchant?.merchant_legal_entity_detail[0]?.pic_phone_number ?? props.merchant?.merchant_personal_detail[0]?.pic_phone_number
        }, {
          label: 'Status',
          key: '',
          prefix: ':',
          type: 'constant',
          placeholder: 'Status',
          value: props.merchant?.blocked ? 'Terblokir' : 'Aktif'
        }]} />
    </Flex>
  );
}
