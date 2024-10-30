import { Flex, Image, Text, Box } from "@chakra-ui/react";

interface FraudCardProps {
  title: string;
  count: number;
  icon: string;
  color: string;
}

export function FraudCard({ title, count, icon, color }: FraudCardProps) {
  return (
    <Flex
      bg="white"
      direction="column"
      p="16px"
      w="33%"
      borderRadius="10px"
      boxShadow="0px 2px 4px rgba(0, 0, 0, 0.1)"
      align="flex-start"
    >
      <Flex align="center" mb="8px">
        <Box
          bg={`${color}10`}
          p="8px"
          borderRadius="50%"
          mr="12px"
        >
          <Image src={icon} alt={title} w="20px" h="20px" />
        </Box>
        <Text fontSize={'16px'}
          fontWeight={700} color="#7E8587">
          {title}
        </Text>
      </Flex>
      <Text fontSize="24px" fontWeight="700" color={color}>
        {count}
      </Text>
    </Flex>
  );
}