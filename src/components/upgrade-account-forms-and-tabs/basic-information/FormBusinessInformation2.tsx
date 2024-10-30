import {Flex, Text} from "@chakra-ui/react";
import {Merchant} from "data-design/src/entity/Merchant.entity";
import {XForm} from "../../form/XForm";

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

export function FormBusinessInformation2(props: FormBusinessInformationProps) {
  return (
    <Flex
      p={'8px 24px'}
      direction={'column'}
      gap={'6px'}>
      <Text
        fontWeight={600}>
        Business Address
      </Text>
      <XForm
        type={'spec1'}
        gap={0}
        forms={[{
          label: 'Provinsi',
          key: '',
          prefix: ':',
          type: 'constant',
          placeholder: 'Provinsi',
          value: props.merchant?.business_address[0]?.province_name
        }, {
          label: 'Kota',
          key: '',
          prefix: ':',
          type: 'constant',
          placeholder: 'Kota',
          value: props.merchant?.business_address[0]?.city_name
        }, {
          label: 'Kecamatan',
          key: '',
          prefix: ':',
          type: 'constant',
          placeholder: 'Kecamatan',
          value: props.merchant?.business_address[0]?.district_name
        }, {
          label: 'Kelurahan',
          key: '',
          prefix: ':',
          type: 'constant',
          placeholder: 'Kelurahan',
          value: props.merchant?.business_address[0]?.subdistrict_name
        }, {
          label: 'Alamat',
          key: '',
          prefix: ':',
          type: 'constant',
          placeholder: 'Alamat',
          value: props.merchant?.business_address[0]?.address
        }]}/>
    </Flex>
  );
}
