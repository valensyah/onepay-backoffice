import { AButton } from "@/components/button/AButton";
import { Flex, Image, Text } from "@chakra-ui/react";

interface DeletedAdminYesNoModalProps {
  onConfirm?(): void
  onCancel?(): void
  loading?: boolean
}

export function DeletedAdminYesNoModal(props: DeletedAdminYesNoModalProps) {
  return (
    <Flex
      pt={'20px'}
      direction={'column'}>
      <Image
        w={'64px'}
        h={'64px'}
        objectFit={'contain'}
        src={'/icons/icon-warning-blue.svg'} />
      <Text
        mt={'12px'}
        fontWeight={700}
        fontSize={'1.3em'}>
        Delete Data User
      </Text>
      <Text
        mt={'5px'}
        fontSize={'.95em'}
        lineHeight={1.3}>
        Are you sure want to delete data user.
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
          Delete
        </AButton>
      </Flex>
    </Flex>
  );
}
