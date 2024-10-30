import { Flex } from "@chakra-ui/react";
import { Merchant } from "data-design/src/entity/Merchant.entity";
import { DocumentCard } from "./DocumentCard";
import { XForm } from "@/components/form/XForm";

interface LegalEntityDocumentsProps {
  merchant?: Merchant
}

export function LegalEntityDocuments(props: LegalEntityDocumentsProps) {
  return (
    <Flex
      direction={'column'}
      gap={'18px'}>
      <Flex 
        gap={'19px'}>
        <Flex 
          flex={1}
          border={`solid 1px #D8D8D8`}
          borderRadius={6}
          p={'12px'}>
          <DocumentCard
            label={'Akta Pendirian'}
            url={props.merchant?.legal_entity_document[0]?.akta_pendirian} />
        </Flex>
        <Flex 
          flex={1}
          border={`solid 1px #D8D8D8`}
          borderRadius={6}
          p={'12px'}>
          <DocumentCard
            label={'NIB Perusahaan'}
            url={props.merchant?.legal_entity_document[0]?.nib_perusahaan} />
        </Flex>
      </Flex>
      <Flex 
        gap={'19px'}>
        <Flex 
          flex={1}
          border={`solid 1px #D8D8D8`}
          borderRadius={6}
          p={'12px'}>
          <DocumentCard
            label={'Identitas Pribadi Komisaris Direksi'}
            url={props.merchant?.legal_entity_document[0]?.identitas_pribadi_komisaris_direksi} />
        </Flex>
        <Flex 
          flex={1}
          border={`solid 1px #D8D8D8`}
          borderRadius={6}
          p={'12px'}>
          <DocumentCard
            label={'NPWP Komisaris Direksi'}
            url={props.merchant?.legal_entity_document[0]?.npwp_komisaris_direksi} />
        </Flex>
      </Flex>
      <Flex 
        gap={'19px'}>
        <Flex 
          flex={1}
          border={`solid 1px #D8D8D8`}
          borderRadius={6}
          p={'12px'}>
          <DocumentCard
            label={'Surat Izin Operasional'}
            url={props.merchant?.legal_entity_document[0]?.surat_izin_operasional} />
        </Flex>
        <Flex 
          flex={1}
          border={`solid 1px #D8D8D8`}
          borderRadius={6}
          p={'12px'}>
          <DocumentCard
            label={'NPWP Perusahaan'}
            url={props.merchant?.legal_entity_document[0]?.npwp_perusahaan} />
        </Flex>
      </Flex>
      <Flex 
        gap={'19px'}>
        <Flex 
          flex={1}
          border={`solid 1px #D8D8D8`}
          borderRadius={6}
          p={'12px'}>
          <DocumentCard
            label={'Surat Kuasa'}
            url={props.merchant?.legal_entity_document[0]?.surat_kuasa} />
        </Flex>
        <Flex 
          flex={1}
          border={`solid 1px #D8D8D8`}
          borderRadius={6}
          p={'12px'}>
          <DocumentCard
            label={'Akta Perubahan'}
            url={props.merchant?.legal_entity_document[0]?.akta_perubahan} />
        </Flex>
      </Flex>
      <XForm 
        type={'spec1'}
        gap={0}
        forms={[{
          label: 'NPWP',
          key: '',
          prefix: ':',
          type: 'constant',
          placeholder: 'NPWP',
          value: props.merchant?.legal_entity_document[0]?.nomor_npwp_perusahaan
        },{
          label: 'Nomor NIB/TDB/SIUP',
          key: '',
          prefix: ':',
          type: 'constant',
          placeholder: 'Nomor NIB/TDB/SIUP',
          value: props.merchant?.legal_entity_document[0]?.nomor_nib_tdp_siup
        },{
          label: 'Nama Lengkap Komisaris / Direksi',
          key: '',
          prefix: ':',
          type: 'constant',
          placeholder: 'Nama Lengkap Komisaris / Direksi',
          value: props.merchant?.legal_entity_document[0]?.nama_lengkap
        },{
          label: 'NIK Lengkap Komisaris / Direksi',
          key: '',
          prefix: ':',
          type: 'constant',
          placeholder: 'NIK Lengkap Komisaris / Direksi',
          value: props.merchant?.legal_entity_document[0]?.nik
        },
        ]} />
    </Flex>
  );
}
