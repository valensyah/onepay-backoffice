import { AButton } from "@/components/button/AButton";
import { Flex, Image, Text } from "@chakra-ui/react";
import { Merchant } from "data-design/src/entity/Merchant.entity";

interface SalesApproveModalProps {
  merchant?: Merchant
  onConfirm?(): void
  onCancel?(): void
  loading?: boolean
}

export function SalesApproveModal(props: SalesApproveModalProps) {
  return (
    <Flex
      pt={'20px'}
      direction={'column'}>
      <Image
        w={'64px'}
        h={'64px'}
        objectFit={'contain'}
        src={'/icons/icon-modal-green.svg'} />
      <Text
        mt={'12px'}
        fontWeight={700}
        fontSize={'1.3em'}>
        Approve
      </Text>
      <Text
        mt={'5px'}
        fontSize={'.95em'}
        lineHeight={1.3}>
        You about to approve "{ props.merchant?.merchant_legal_entity_detail[0]?.business_name ?? props.merchant?.merchant_personal_detail[0]?.business_name }" fee submission.
      </Text>
      <Flex
        mt={'18px'}
        gap={'12px'}>
        <AButton
          flex={1}
          variant={'outline'}
          onClick={props.onCancel}>
          Cancel
        </AButton>
        <AButton
          flex={1}
          isLoading={props.loading}
          onClick={props.onConfirm}>
          Approve
        </AButton>
      </Flex>
    </Flex>
  );
}
