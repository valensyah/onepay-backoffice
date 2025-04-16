import { Alert, Image, AlertIcon, Text } from "@chakra-ui/react";

interface fieldInfoProps {
  text: string;
  type?: string;
}

export const FieldInfo = ({ text, type }: fieldInfoProps) => {
  return (
    <Alert
      status="info"
      variant="solid"
      bg="#C5E7FF"
      py={3}
      borderRadius="lg"
      gap={"7.5px"}
    >
      <Image
        src="../../icons/icon-warning.svg"
        w={"20px"}
        filter={"hue-rotate(246deg) saturate(1)"}
      />
      <Text
        color="#0085E4"
        fontWeight="500"
        fontSize={"14px"}
      >
        {text}
      </Text>
    </Alert>
  );
};

export default FieldInfo;
