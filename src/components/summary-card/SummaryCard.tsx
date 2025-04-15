import React from "react";
import { Box, Flex, Text, Image, Divider } from "@chakra-ui/react";

interface SummaryCardProps {
  title: string;
  description: string;
  transactionCount: number;
  sendMoneyCount: number;
  bgColor?: string;
  type?: string;
}

export const SummaryCard: React.FC<SummaryCardProps> = ({
  title,
  description,
  transactionCount,
  sendMoneyCount,
  bgColor = "#FFE5E5",
  type,
}) => {
  return (
    <Box bg="white" borderRadius="xl" overflow="hidden" flex="1" minW="300px">
      <Flex p={6} direction="column" gap={4}>
        {/* Header */}
        <Flex gap={3} align="center">
          <Box
            bg={bgColor}
            p={2}
            borderRadius="lg"
            display="flex"
            alignItems="center"
            justifyContent="center"
          >
            {(type as string) === "void" ? (
              <Image
                src="/icons/voidtypevoid.svg"
                alt="IDR"
                w="24px"
                h="24px"
              />
            ) : (
              <Image
                src="/icons/voidtyperefund.svg"
                alt="IDR"
                w="24px"
                h="24px"
              />
            )}
          </Box>
          <Box>
            <Text fontSize="lg" fontWeight="semibold" color="gray.800">
              {title}
            </Text>
            <Text fontSize="sm" color="gray.500">
              {description}
            </Text>
          </Box>
        </Flex>
        <Divider borderColor="gray.200" />

        {/* Counts */}
        <Flex gap={8} mt={2}>
          <Box flex={1} textAlign="center">
            <Text fontSize="3xl" fontWeight="bold" color="gray.800">
              {transactionCount}
            </Text>
            <Text fontSize="sm" color="gray.500">
              Transaction
            </Text>
          </Box>
          <Divider
            orientation="vertical"
            borderColor="gray.200"
            height="auto"
          />
          <Box flex={1} textAlign="center">
            <Text fontSize="3xl" fontWeight="bold" color="gray.800">
              {sendMoneyCount}
            </Text>
            <Text fontSize="sm" color="gray.500">
              Send Money
            </Text>
          </Box>
        </Flex>
      </Flex>
    </Box>
  );
};
