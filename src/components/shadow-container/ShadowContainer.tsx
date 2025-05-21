import { Flex } from "@chakra-ui/react";

interface ShadowContainerProps {
  children?: any;
  p?: string | number;
  w?: string | number;
}

export function ShadowContainer(props: ShadowContainerProps) {
  return (
    <Flex
      borderRadius={8}
      boxShadow={"0px 4px 40px rgba(0, 0, 0, 0.05)"}
      p={props.p ?? "12px 20px"}
      bg={"#FFF"}
      w={props.w ? props.w : "100%"}
    >
      {props.children}
    </Flex>
  );
}
