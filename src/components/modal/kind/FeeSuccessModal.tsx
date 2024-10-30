import { AButton } from "@/components/button/AButton";
import { Flex, Image, Text } from "@chakra-ui/react";
import { Merchant } from "data-design/src/entity/Merchant.entity";

interface FeeSuccessModalProps {
  onOK?(): void
  approve?: boolean
}

export function FeeSuccessModal(props: FeeSuccessModalProps) {
  return (
    <Flex
      pt={'20px'}
      direction={'column'}
      align={'center'}>
      <Image
        w={'48px'}
        h={'48px'}
        objectFit={'contain'}
        src={'/icons/icon-done.svg'} />
      <Text
        mt={'12px'}
        fontWeight={700}
        fontSize={'1.3em'}>
        Submit Success
      </Text>
      {props.approve || <Text
        mt={'5px'}
        fontSize={'.95em'}
        lineHeight={1.3}
        textAlign={'center'}>
        Setup fee is success! Please wait for Head of Sales approval.
      </Text>}

      <Flex
        mt={'18px'}
        gap={'12px'}>
        <AButton variant="outline"
          flex={1}
          w={200}
          onClick={props.onOK}>
          OK
        </AButton>
      </Flex>
    </Flex>
  );
}
