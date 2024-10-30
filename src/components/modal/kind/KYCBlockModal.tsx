import { AButton } from "@/components/button/AButton";
import { Flex, Image, Text } from "@chakra-ui/react";
import { Merchant } from "data-design/src/entity/Merchant.entity";

interface KYCBlockModalProps {
  merchant?: Merchant
  onConfirm?(): void
  onCancel?(): void
  loading?: boolean
}

export function KYCBlockModal(props: KYCBlockModalProps) {
  return (
    <Flex
      pt={'20px'}
      direction={'column'}>
      <Image
        w={'64px'}
        h={'64px'}
        objectFit={'contain'}
        src={'/icons/icon-modal-block.svg'} />
      <Text
        mt={'12px'}
        fontWeight={700}
        fontSize={'1.3em'}>
        Block Merchant
      </Text>
      <Text
        mt={'5px'}
        fontSize={'.95em'}
        lineHeight={1.3}>
        You about to block "Business Name".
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
          bg={'#CA024F !important'}
          color={'#FFF'}
          onClick={props.onConfirm}>
          Confirm Block
        </AButton>
      </Flex>
    </Flex>
  );
}
