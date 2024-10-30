import { TransactionManualAssign } from "@/csv-types.data";
import { Flex, Image, Input, Text } from "@chakra-ui/react";

interface MatchingSearchProps {
  onPress?(): void
  data?: TransactionManualAssign
}

export function MatchingSearch(props: MatchingSearchProps) {
  return (
    <Flex
      flex={1}
      position={'relative'}
      border={'solid 1px #DDD'}
      borderRadius={4}
      h={'32px'}
      w={'140px'}
      cursor={'pointer'}
      onClick={props.onPress}>
      <Text
        alignSelf={'center'}
        ml={'8px'}>
        { props.data?.transaction.id ?? '-' }
      </Text>
      <Flex
        position={'absolute'}
        w={'32px'}
        h={'calc(100% + 2px)'}
        justify={'center'}
        align={'center'}
        m={'-1px'}
        bg={'#F7F7FC'}
        border={'solid 1px #DDD'}
        borderRadius={4}
        right={0}>
        <Image
          src={'/icons/icon-search-blue.svg'}
          w={'13px'}
          h={'13px'}
          objectFit={'contain'} />
      </Flex>
    </Flex>
  );
}
