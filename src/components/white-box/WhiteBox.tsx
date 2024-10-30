import { Flex } from '@chakra-ui/react';

interface WhiteBoxProps {
  children?: any;
  w?: number | string;
}

export function WhiteBox(props: WhiteBoxProps) {
  return (
    <Flex
      w={props.w}
      bg={'#FFF'}
      p={'72px 56px'}
      direction={'column'}
      shadow={'0px 0px 10px rgba(0, 0, 0, 0.1)'}
      borderRadius={'24px'}
    >
      {props.children}
    </Flex>
  );
}
