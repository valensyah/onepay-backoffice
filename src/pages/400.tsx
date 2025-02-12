import { Template } from '@/template';
import { Box, Flex, Text, Button, Icon } from '@chakra-ui/react';
import { FaExclamationTriangle, FaHome } from 'react-icons/fa';
import { useRouter } from 'next/router';

export default function NotFoundPage() {
  const router = useRouter();

  return (
    <Template>
      <Flex 
        direction="column" 
        align="center"
        justify="center"
        minH="calc(100vh - 80px)"
        p={6}
        textAlign="center"
      >
        <Box 
          mb={6}
          fontSize="64px"
          color="orange.500"
        >
          <Icon as={FaExclamationTriangle} />
        </Box>

        <Text 
          fontSize="2xl" 
          fontWeight="bold"
          color="gray.800"
          mb={3}
        >
          Bad Request (400)
        </Text>
        
        <Text
          color="gray.600"
          fontSize="lg"
          maxW="md"
          mb={8}
        >
          Sorry, we couldn't process your request. Please try again or return to the homepage.
        </Text>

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