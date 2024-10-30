import { AButton } from "@/components/button/AButton";
import { XForm } from "@/components/form/XForm";
import { Flex } from "@chakra-ui/react";
import { BusinessType, Merchant } from "data-design/src/entity/Merchant.entity";
import _ from "lodash";
import { DocumentCard } from "./DocumentCard";
import { LegalEntityDocuments } from "./LegalEntityDocuments";
import { PersonalDocuments } from "./PersonalDocuments";

interface TabDocumentsProps {
  merchant?: Merchant
}

export function TabDocuments(props: TabDocumentsProps) {
  const list_image: string[] = Array(5).fill('');

  return (
    <Flex
      direction={'column'}
      p={'8px 24px'}
      gap={'16px'}>
      {/* <Flex justify={'flex-end'}>
        <AButton>
          + Add Document
        </AButton>
      </Flex> */}
      { props.merchant?.business_type === BusinessType.PERSONAL && <PersonalDocuments
        merchant={props.merchant} /> }
      { props.merchant?.business_type === BusinessType.LEGAL_ENTITY && <LegalEntityDocuments
        merchant={props.merchant} /> }
    </Flex>
  );
}
