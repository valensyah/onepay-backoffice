import { Template } from '@/template';
import { Box, Flex, Text, Button, Icon } from '@chakra-ui/react';
import { FaTools, FaHome } from 'react-icons/fa';
import { useRouter } from 'next/router';

export default function NotFoundPage() {
  const router = useRouter();

  return (
    <Template>
      <Flex 
        direction="column" 
        align="center"
        justify="center"
        minH="calc(100vh - 80px)" // Accounting for navbar height
        p={6}
        textAlign="center"
      >
        {/* Icon */}
        <Box 
          mb={6}
          fontSize="64px"
          color="gray.600"
        >
          <Icon as={FaTools} />
        </Box>

        {/* Error Messages */}
        <Text 
          fontSize="2xl" 
          fontWeight="bold"
          color="gray.800"
          mb={3}
        >
          Technical Issue
        </Text>
        
        <Text
          color="gray.600"
          fontSize="lg"
          maxW="md"
          mb={8}
        >
          We're currently experiencing some technical difficulties. 
          Our team is working to resolve the issue as quickly as possible.
        </Text>

        {/* Action Button */}
        <Button
          leftIcon={<FaHome />}
          colorScheme="blue"
          size="lg"
          onClick={() => router.push('/')}
        >
          Return to Homepage
        </Button>
      </Flex>
    </Template>
  );
}