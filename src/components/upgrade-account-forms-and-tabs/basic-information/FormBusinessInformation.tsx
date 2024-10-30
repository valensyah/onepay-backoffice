import { Flex, Text } from "@chakra-ui/react";
import { Merchant } from "data-design/src/entity/Merchant.entity";
import { XForm } from "../../form/XForm";

interface FormBusinessInformationProps {
  merchant?: Merchant
}

const getBusinessName = (merchant: Merchant | undefined) => {
  if (merchant?.merchant_legal_entity_detail?.length) {
    return merchant.merchant_legal_entity_detail[0].business_name;
  } else if (merchant?.merchant_personal_detail?.length) {
    return merchant.merchant_personal_detail[0].business_name;
  }
  return ''; // Default value if both are unavailable
};

export function FormBusinessInformation(props: FormBusinessInformationProps) {
  return (
    <Flex
      p={'8px 24px'}
      direction={'column'}
      gap={'6px'}>
      <Text
        fontWeight={600}>
        Business Detail
      </Text>
      <XForm
        type={'spec1'}
        gap={0}
        forms={[{
          label: 'Entity Type',
          key: '',
          prefix: ':',
          type: 'constant',
          placeholder: 'Entity Type',
          value: props.merchant?.merchant_legal_entity_detail[0]?.entity_detail?.label ?? 'Personal'
        }, {
          label: 'Bussiness Name',
          key: '',
          prefix: ':',
          type: 'constant',
          placeholder: 'Bussiness Name',
          value: getBusinessName(props.merchant)
        }, {
          label: 'Company Name',
          key: '',
          prefix: ':',
          type: 'constant',
          placeholder: 'Company Name',
          value: props.merchant?.merchant_legal_entity_detail[0]?.company_name ?? props.merchant?.merchant_personal_detail[0]?.business_name
        }, {
          label: 'Industry',
          key: '',
          prefix: ':',
          type: 'constant',
          placeholder: 'Industry',
          value: props.merchant?.merchant_legal_entity_detail[0]?.business_line.label ?? props.merchant?.merchant_personal_detail[0]?.business_line.label
        }, {
          label: 'Employee Size',
          key: '',
          prefix: ':',
          type: 'constant',
          placeholder: 'Employee Size',
          value: props.merchant?.merchant_legal_entity_detail[0]?.number_of_employees.label ?? props.merchant?.merchant_personal_detail[0]?.number_of_employees.label
        }, {
          label: 'Average Transaction per Month',
          key: '',
          prefix: ':',
          type: 'constant',
          placeholder: 'Average Transaction per Month',
          value: props.merchant?.merchant_legal_entity_detail[0]?.transaction_size_monthly.label ?? props.merchant?.merchant_personal_detail[0]?.transaction_size_monthly.label
        }, {
          label: 'Website',
          key: '',
          prefix: ':',
          type: 'constant',
          placeholder: 'Website',
          value: props.merchant?.merchant_legal_entity_detail[0]?.website ?? props.merchant?.merchant_personal_detail[0]?.website
        }, {
          label: 'Role',
          key: '',
          prefix: ':',
          type: 'constant',
          placeholder: 'Role',
          value: props.merchant?.merchant_legal_entity_detail[0]?.pic_role.label ?? props.merchant?.merchant_personal_detail[0]?.pic_role.label
        }, {
          label: 'Mobile Number',
          key: '',
          prefix: ':',
          type: 'constant',
          placeholder: 'Mobile Number',
          value: props.merchant?.merchant_legal_entity_detail[0]?.pic_phone_number ?? props.merchant?.merchant_personal_detail[0]?.pic_phone_number
        }]} />
    </Flex>
  );
}
