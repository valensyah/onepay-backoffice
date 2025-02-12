import { Template } from '@/template';
import { Box, Flex, Text, Button, Icon } from '@chakra-ui/react';
import { FaBan, FaHome } from 'react-icons/fa';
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
          color="red.500"
        >
          <Icon as={FaBan} />
        </Box>

        <Text 
          fontSize="2xl" 
          fontWeight="bold"
          color="gray.800"
          mb={3}
        >
          Method Not Allowed (405)
        </Text>
        
        <Text
          color="gray.600"
          fontSize="lg"
          maxW="md"
          mb={8}
        >
          The request method is not supported for this route. Please return to the homepage.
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