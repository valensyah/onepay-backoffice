import { Box, Flex } from "@chakra-ui/react";
import { CSSProperties } from "react";

interface InputIconContainerProps {
  children?: any
  leftItem?: any
  rightItem?: any
  style?: CSSProperties
}

export function InputIconContainer(props: InputIconContainerProps) {
  return (
    <Flex
      align={'center'}
      position={'relative'}
      style={props.style}>
      <Box
        position={'absolute'}
        zIndex={99}>
        { props.leftItem }
      </Box>
      { props.children }
      <Box
        right={0}
        position={'absolute'}
        zIndex={99}>
        { props.rightItem }
      </Box>
    </Flex>
  );
}
