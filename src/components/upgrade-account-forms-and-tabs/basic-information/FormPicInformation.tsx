import {Flex, TabPanel, Text, useToast} from "@chakra-ui/react";
import axios from "axios";
import { Merchant } from "../../../../data-design/src/entity/Merchant.entity";
import { useEffect, useState } from "react";
import { XForm } from "../../form/XForm";
import {defaultErrorToastProps} from "@/util";

interface FormAccountInformationProps {
  merchant?: Merchant
}

export function FormPICInformation(props: FormAccountInformationProps) {
  return (
    <Flex
      p={'8px 24px'}
      direction={'column'}
      gap={'6px'}>
      <Text
        fontWeight={600}>
       PIC Business
      </Text>
      <XForm
        type={'spec1'}
        gap={0}
        forms={[{
          label: 'Name',
          key: '',
          prefix: ':',
          type: 'constant',
          value: props.merchant?.list_legal_entity_pic[0]?.name || '',
          placeholder: 'Name'
        }, {
          label: 'Mobile Number',
          key: '',
          prefix: ':',
          type: 'constant',
          placeholder: 'Mobile Number',
          value: props.merchant?.list_legal_entity_pic[0]?.phone_number || ''
        }, {
          label: 'Email',
          key: '',
          prefix: ':',
          type: 'constant',
          placeholder: 'Email',
          value: props.merchant?.list_legal_entity_pic[0]?.email || ''
        }]} />
      <br/>
      <Text
        fontWeight={600}>
        PIC Finance
      </Text>
      <XForm
        type={'spec1'}
        gap={0}
        forms={[{
          label: 'Name',
          key: '',
          prefix: ':',
          type: 'constant',
          value: props.merchant?.list_legal_entity_pic[1]?.name || '',
          placeholder: 'Label'
        }, {
          label: 'Mobile Number',
          key: '',
          prefix: ':',
          type: 'constant',
          placeholder: 'Mobile Number',
          value: props.merchant?.list_legal_entity_pic[1]?.phone_number || ''
        }, {
          label: 'Email',
          key: '',
          prefix: ':',
          type: 'constant',
          placeholder: 'Email',
          value: props.merchant?.list_legal_entity_pic[1]?.email || ''
        }]} />
      <br/>
      <Text
        fontWeight={600}>
        PIC Technic
      </Text>
      <XForm
        type={'spec1'}
        gap={0}
        forms={[{
          label: 'Name',
          key: '',
          prefix: ':',
          type: 'constant',
          value: props.merchant?.list_legal_entity_pic[2]?.name || '',
          placeholder: 'Label'
        }, {
          label: 'Mobile Number',
          key: '',
          prefix: ':',
          type: 'constant',
          placeholder: 'Mobile Number',
          value: props.merchant?.list_legal_entity_pic[2]?.phone_number || ''
        }, {
          label: 'Email',
          key: '',
          prefix: ':',
          type: 'constant',
          placeholder: 'Email',
          value: props.merchant?.list_legal_entity_pic[2]?.email || ''
        }]} />
    </Flex>
  );
}
