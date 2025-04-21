import { AButton } from '@/components/button/AButton';
import { StaticBackground } from '@/components/StaticBackground';
import { WhiteBox } from '@/components/white-box/WhiteBox';
import { setup } from '@/csrf';
import { defaultErrorToastProps } from '@/util';
import {
  Flex,
  HStack,
  Image,
  Link,
  PinInput,
  PinInputField,
  Text,
  ToastPosition,
  useToast,
} from '@chakra-ui/react';
import axios from 'axios';
import { useTokenCookie } from 'cookies.util';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import { ReCaptchaProvider } from "next-recaptcha-v3";

interface OTPAuthData {
  email: string;
  otp_token: string;
  otp: string;
}

const RECAPTCHA_SITE_KEY = process.env.RECAPTCHA_SITE_KEY;
const cookies_name = process.env.COOKIES_NAME ?? 'kue-onepay-backoffice';

export const getServerSideProps = setup(async (context: any) => {
  let is_login = false;
  let token = '';
  try {
    if (context.cookies[cookies_name]) {
      is_login = true;
    }
  } catch (error) {
    return { props: { token: '' } };
  } finally {
    if (is_login === true) {
      return {
        redirect: {
          destination: '/main',
          permanent: false,
        },
      };
    } else {
      return { props: { token, RECAPTCHA_SITE_KEY } };
    }
  }
});

export default function OTPAuthPage(props: any) {
  const router = useRouter();
  const toast = useToast();
  const [data, setData] = useState<OTPAuthData>({
    email: router.query.email as string,
    otp_token: router.query.token as string,
    otp: '',
  });
  const [loading, setLoading] = useState<boolean>(false);
  const [tryVerify, settryVerify] = useState<boolean>(false);
  const cookie = useTokenCookie();

  const handleChange = (otp: string) => {
    setData({ ...data, otp });
    settryVerify(false);
  };

  useEffect(() => {
    verifyToken().then((r) => r);
  }, [router]);

  useEffect(() => {
    if (data.otp.length >= 6 && !tryVerify) {
      verifyOTP().then((r) => r);
      settryVerify(true);
    }
  });

  async function verifyToken() {
    const { token, email } = router.query;
    try {
      const response = await axios.post('/verify-token', {
        token,
        email,
      });
      if (response.status === 200) {
        return response.data;
      } else {
        toast({
          description: response.data,
          position: 'top' as ToastPosition,
          duration: 1000,
          isClosable: true,
          title: 'Error verifying token',
          status: 'error',
        });
        await waitForToast(500);
        await router.push('/login');
      }
    } catch (error: any) {
      console.error('Error verifying token', error);
      toast({
        description: error.response.data.toString(),
        ...defaultErrorToastProps,
      });
      await waitForToast(2000);
      await router.push('/login');
    }
  }

  async function verifyOTP() {
    setLoading(true);
    console.log('Verifying OTP', data);
    try {
      const response = await axios.post('/verify-otp', data);
      console.log('response', response.data);
      const { otp_token, email } = response.data;
      if (response.data.status === 202) {
        toast({
          description: response.data.message,
          ...defaultErrorToastProps,
          onCloseComplete: () => {
            window.location.href = `/otp-auth?token=${otp_token}&email=${email}`;
          },
          duration: 2500,
        });
        return;
      }
      cookie.setToken(response.data);

      const localStorageKey = 'channel_list';
      localStorage.removeItem(localStorageKey);

      window.location.href = '/main';
    } catch (err: any) {
      console.error("Error verifying OTP", err);
      if (err.response?.status === 429) {
        // If the OTP limit has been reached, redirect to the OTP auth page with new token
        toast({
          description: err.response?.data?.message || err.response?.data,
          ...defaultErrorToastProps,
        });
      } else {
        toast({
          description:
            err.response?.data ||
            'An error occurred during OTP verification. Please try again.',
          ...defaultErrorToastProps,
        });
      }
    } finally {
      setLoading(false);
    }
  }

  async function waitForToast(duration: number) {
    return new Promise<void>((resolve) => {
      const timer = setTimeout(() => resolve(), duration); // Wait for the toast duration

      const toastElement = document.querySelector('[role="alert"]'); // Find the toast element (assuming it's an alert role)

      if (toastElement) {
        // When the toast is manually closed, clear the timer and resolve the promise
        toastElement.addEventListener('click', () => {
          clearTimeout(timer);
          resolve();
        });
      }
    });
  }

  async function resendMail() {
    setLoading(true);
    try {
      const token = (await axios.post('/resend-otp', data)).data;
      toast({
        description:
          'We have sent you a new OTP via email. Please check your email.',
        status: 'success',
        duration: 3000,
        isClosable: true,
        position: 'top',
      });
      await waitForToast(3000);
      window.location.href = `/otp-auth?token=${token}&email=${data.email}`;
    } catch (error: any) {
      toast({
        description: error.response.data.toString(),
        ...defaultErrorToastProps,
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <ReCaptchaProvider reCaptchaKey={process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY}>
    <StaticBackground>
      <Flex
        w={'100%'}
        h={'100vh'}
        align={'center'}
        justify={'center'}
        p={{ base: '50px' }}
        backgroundPosition="center"
        backgroundRepeat="no-repeat"
        backgroundSize="cover"
      >
        <WhiteBox>
          <Flex justify={{ base: 'center', lg: 'left' }}>
            <Image
              objectFit={'contain'}
              mb={{ base: '20px', lg: '20px' }}
              w={'170px'}
              mx={'auto'}
              src={'/icons/logo.svg'}
            />
          </Flex>
          <Flex gap={'2px'} direction={'column'} alignItems={'center'}>
            <Text fontSize={'28px'} fontWeight={400}>
              <b>OTP Verification</b>
            </Text>
            <Text align={{ base: 'center' }}>
              We have sent 6 digit code to your email at
            </Text>
            <Text>
              <b>{router.query.email}</b> <br />
            </Text>
            <Text align={{ base: 'center' }}>
              Please check your spam folder if you don't see it
            </Text>
            <HStack my={'24px'}>
              <PinInput onChange={handleChange}>
                <PinInputField />
                <PinInputField />
                <PinInputField />
                <PinInputField />
                <PinInputField />
                <PinInputField />
              </PinInput>
            </HStack>
            <Text mb={2}>Didn't receive an email?</Text>
            <AButton
              isLoading={loading}
              w={'50%'}
              onClick={resendMail}
              color={'white'}
              bg={'#0161A5'}
              _hover={{
                bg: '#1373df',
              }}
              borderRadius={'8px'}
            >
              Resend Email
            </AButton>
            <Text mt={6}>
              Need help?{' '}
              <Link color={'#2394E5'} href="#">
                Contact Us
              </Link>
            </Text>
          </Flex>
        </WhiteBox>
      </Flex>
    </StaticBackground>
    </ReCaptchaProvider>
  );
}
