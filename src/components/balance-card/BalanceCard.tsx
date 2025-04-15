import { 
  Box, 
  Flex,
  Icon,
  Text,
  useColorModeValue,
} from "@chakra-ui/react";
import { InfoIcon, WarningIcon } from "@chakra-ui/icons";

interface BalanceCardProps {
  title: string
  amount: number
  infoText?: string
  color?: string
}

export function BalanceCard({ title, amount, infoText }: BalanceCardProps) {
    return (
        <Box
          display="flex"
          flexDirection="column"
          flex={1}
          p={6}
          borderRadius="lg"
          border="1px solid"
          borderColor={useColorModeValue("gray.200", "gray.700")}
          bg={useColorModeValue("white", "gray.800")}
          boxShadow={"md"}
        >
            <Text color="#B1BBBD" fontSize="md">
                {title ?? '-'}
            </Text>

            <Flex 
              alignItems={'center'} 
              gap={'8px'}
              mb={4}
            >
                <Text color="gray.600" fontSize="md">
                    IDR
                </Text>
                <Text 
                color="#1890FF" 
                fontWeight="bold" 
                fontSize="3xl"
                >
                    {Intl.NumberFormat('id-ID').format(amount || 0)}
                </Text>
            </Flex>

            <Flex alignItems="center">
                <Icon 
                    as={InfoIcon}
                    color="gray.400"
                    boxSize={3}
                    mr={2} 
                />
                <Text color="#555770" fontSize="sm">
                    {infoText ?? '-'}
                </Text>
            </Flex>
        </Box>
    )
}