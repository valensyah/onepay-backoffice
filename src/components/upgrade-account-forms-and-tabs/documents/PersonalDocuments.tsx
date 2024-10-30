import {Flex} from "@chakra-ui/react";
import {Merchant} from "data-design/src/entity/Merchant.entity";
import {PersonalDocument} from "data-design/src/entity/PersonalDocument.entity";
import _ from "lodash";
import {DocumentCard} from "./DocumentCard";
import {XForm} from "@/components/form/XForm";

interface PersonalDocumentsProps {
  merchant?: Merchant
}

export function PersonalDocuments(props: PersonalDocumentsProps) {
  return (
    <Flex
      direction={'column'}
      gap={'18px'}>
      <XForm
        type={'spec1'}
        gap={0}
        forms={[{
          label: 'Nama Lengkap',
          key: '',
          prefix: ':',
          type: 'constant',
          placeholder: 'Nama Lengkap',
          value: props.merchant?.personal_document[0]?.nama_lengkap
        }, {
          label: 'No KTP',
          key: '',
          prefix: ':',
          type: 'constant',
          placeholder: 'No KTP',
          value: props.merchant?.personal_document[0]?.nik
        }, {
          label: 'NPWP',
          key: '',
          prefix: ':',
          type: 'constant',
          placeholder: 'NPWP',
          value: props.merchant?.personal_document[0]?.nomor_npwp
        },
        ]}/>
      <Flex
        gap={'19px'}>
        <Flex
          flex={1}
          border={`solid 1px #D8D8D8`}
          borderRadius={6}
          p={'12px'}>
          <DocumentCard
            label={'KTP'}
            url={props.merchant?.personal_document[0]?.ktp}/>
        </Flex>
        <Flex
          flex={1}
          border={`solid 1px #D8D8D8`}
          borderRadius={6}
          p={'12px'}>
          <DocumentCard
            label={'KTP Selfie'}
            url={props.merchant?.personal_document[0]?.ktp_selfie}/>
        </Flex>
        <Flex>
        </Flex>
        <Flex
          flex={1}
          border={`solid 1px #D8D8D8`}
          borderRadius={6}
          p={'12px'}>
          <DocumentCard
            label={'NPWP'}
            url={props.merchant?.personal_document[0]?.npwp}/>
        </Flex>
      </Flex>
    </Flex>
  );
}
