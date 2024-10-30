import { AButton } from "@/components/button/AButton";
import { Flex, Image, Text } from "@chakra-ui/react";
import { Merchant } from "data-design/src/entity/Merchant.entity";

interface KYCApproveModalProps {
  merchant?: Merchant
  onConfirm?(): void
  onCancel?(): void
  loading?: boolean
}

export function KYCApproveModal(props: KYCApproveModalProps) {
  return (
    <Flex
      pt={'20px'}
      direction={'column'}>
      <Image
        w={'64px'}
        h={'64px'}
        objectFit={'contain'}
        src={'/icons/icon-modal-approve.svg'} />
      <Text
        mt={'12px'}
        fontWeight={700}
        fontSize={'1.3em'}>
        Confirm Verification
      </Text>
      <Text
        mt={'5px'}
        fontSize={'.95em'}
        lineHeight={1.3}>
        You about to verify "{props.merchant?.merchant_legal_entity_detail[0]?.business_name ?? props.merchant?.merchant_personal_detail[0]?.business_name}", after verify you cannot change Merchant Data.
      </Text>
      <Flex
        mt={'18px'}
        gap={'12px'}>
        <AButton
          flex={1}
          variant={'outline'}
          borderColor={'#7E8587'}
          color={'#7E8587'}
          onClick={props.onCancel}>
          Cancel
        </AButton>
        <AButton
          flex={1}
          isLoading={props.loading}
          onClick={props.onConfirm}>
          Confirm
        </AButton>
      </Flex>
    </Flex>
  );
}
