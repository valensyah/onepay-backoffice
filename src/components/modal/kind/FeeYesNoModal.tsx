import { AButton } from "@/components/button/AButton";
import { Flex, Image, Text } from "@chakra-ui/react";
import { Merchant } from "data-design/src/entity/Merchant.entity";

interface FeeYesNoModalProps {
  onConfirm?(): void
  onCancel?(): void
  loading?: boolean
}

export function FeeYesNoModal(props: FeeYesNoModalProps) {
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
        Set Up Fee
      </Text>
      <Text
        mt={'5px'}
        fontSize={'.95em'}
        lineHeight={1.3}>
        Are you sure want to confirm this fee to the merchant? You will need an approval from Head of Sales.
      </Text>
      <Flex
        mt={'18px'}
        gap={'12px'}>
        <AButton variant={'outline'}
          flex={1}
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
