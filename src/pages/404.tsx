import { Template } from '@/template';
import {
  Box,
  Flex,
  Text,
  Icon,
  VStack,
  Button,
  useColorModeValue,
  keyframes,
  Container
} from '@chakra-ui/react';
import { FaHome } from 'react-icons/fa';
import NextLink from 'next/link';
import { useEffect, useState } from 'react';

const float = keyframes`
  0% { transform: translateY(0px); }
  50% { transform: translateY(-20px); }
  100% { transform: translateY(0px); }
`;

const cookieName = process.env.NEXT_PUBLIC_COOKIES_NAME ?? 'kue-onepay-backoffice';

function getClientCookie(name: string): string | undefined {
  if (typeof document === 'undefined') return undefined;
  const match = document.cookie.match(new RegExp('(?:^|; )' + name + '=([^;]*)'));
  return match ? decodeURIComponent(match[1]) : undefined;
}

function decodeJWTPayload(token: string): any {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const payload = atob(parts[1].replace(/-/g, '+').replace(/_/g, '/'));
    return JSON.parse(payload);
  } catch {
    return null;
  }
}

export default function NotFoundPage() {
  const [dashboardUrl, setDashboardUrl] = useState<string>('/login');

  useEffect(() => {
    const token = getClientCookie(cookieName);
    if (token) {
      const payload = decodeJWTPayload(token);
      // Partner JWT berisi data.partner_id, admin JWT tidak
      if (payload?.data?.partner_id) {
        setDashboardUrl('/main/partner-dashboard');
      } else {
        setDashboardUrl('/main');
      }
    }
  }, []);

  const bgGradient = useColorModeValue(
    'linear(to-b, gray.50, white)',
    'linear(to-b, gray.900, gray.800)'
  );
  const textColor = useColorModeValue('gray.600', 'gray.300');
  const headingColor = useColorModeValue('gray.800', 'white');

  return (
    <Template>
      <Container maxW="container.xl" px={6}>
        <Flex
          direction="column"
          align="center"
          justify="center"
          minH="calc(100vh - 80px)"
          textAlign="center"
          py={16}
        >
          <VStack spacing={6}>
            {/* Animated Ghost */}
            <Box
              fontSize={["120px", "150px", "180px"]}
              lineHeight={1}
              animation={`${float} 3s ease-in-out infinite`}
              mb={4}
              role="img"
              aria-label="Ghost emoji"
            >
              👻
            </Box>

            {/* Error Messages */}
            <VStack spacing={3}>
              <Text
                fontSize={["4xl", "5xl", "6xl"]}
                fontWeight="bold"
                color={headingColor}
                lineHeight={1}
              >
                404
              </Text>
              <Text
                fontSize={["xl", "2xl"]}
                fontWeight="semibold"
                color={headingColor}
              >
                Oops! Page not found
              </Text>
              <Text
                color={textColor}
                fontSize={["md", "lg"]}
                maxW="md"
                px={4}
              >
                The page you're looking for seems to have vanished into thin air.
                Maybe it's playing hide and seek?
              </Text>
            </VStack>

            {/* Action Buttons */}
            <Flex
              gap={4}
              mt={8}
              direction={["column", "row"]}
              w={["full", "auto"]}
            >
              <Button
                as={NextLink}
                href={dashboardUrl}
                leftIcon={<Icon as={FaHome} />}
                colorScheme="blue"
                size="lg"
                width={["full", "auto"]}
              >
                Return Home
              </Button>
            </Flex>
          </VStack>
        </Flex>
      </Container>
    </Template>
  );
}