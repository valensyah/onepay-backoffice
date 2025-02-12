import { AButton } from '@/components/button/AButton';
import { XForm } from '@/components/form/XForm';
import { setup } from '@/csrf';
import { defaultErrorToastProps } from '@/util';
import { Flex, Image, Text, useToast } from '@chakra-ui/react';
import axios from 'axios';
import { useTokenCookie } from 'cookies.util';
import { useState } from 'react';

export const getServerSideProps = setup(async (context: any) => {
  return { props: {} };
});

interface LoginPageProps {}

export namespace LoginDTO {
  export interface LoginRequestData {
    email: string;
    password: string;
  }
}

export default function LoginPage() {
  const cookie = useTokenCookie();
  const [login_data, setLoginData] = useState<LoginDTO.LoginRequestData>({
    email: '',
    password: '',
  });
  const [loading, setLoading] = useState<boolean>(false);
  const toast = useToast();

  async function login() {
    if (login_data.email.length == 0 && login_data.password.length == 0) {
      toast({
        description: 'Email dan password tidak boleh kosong',
        ...defaultErrorToastProps,
      });
      setLoading(false);
      return;
    } else {
      if (login_data.email.length == 0) {
        toast({
          description: 'Email tidak boleh kosong',
          ...defaultErrorToastProps,
        });
        setLoading(false);
        return;
      } else if (!/^\S+@\S+\.\S+$/.test(login_data.email)) {
        toast({
          description: 'Email tidak valid',
          ...defaultErrorToastProps,
        });
        setLoading(false);
        return;
      } else if (login_data.password == '') {
        toast({
          description: 'Password tidak boleh kosong',
          ...defaultErrorToastProps,
        });
        setLoading(false);
        return;
      }
    }
    setLoading(true);
    try {
      const token: string = (
        await axios.post('/login', login_data, {
          withCredentials: true,
        })
      ).data;
      if(!token) {
        toast({
          description: 'Email atau password salah',
          status: 'error',
          duration: 5000,
          isClosable: true,
          position: 'top',
        });
        setLoading(false);
        return
      }
      window.location.href = `/otp-auth?token=${token}&email=${login_data.email}`;
    } catch (err: any) {
      toast({
        description: err.response.data,
        status: 'error',
        duration: 5000,
        isClosable: true,
        position: 'top',
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <Flex w={'100%'} minH={'100vh'}>
      <Flex
        flex={1}
        position={'sticky'}
        top={0}
        left={0}
        height={'100vh'}
        bg={'#FFF'}
        justify={'space-between'}
        direction={'column'}
      >
        <Flex w={'100%'} mt={'10%'} justify={'center'}>
          <Image
            objectFit={'contain'}
            objectPosition={'left'}
            w={'170px'}
            h={'130px'}
            src={'/logo.svg'}
          />
        </Flex>
        <Image
          objectFit={'contain'}
          objectPosition={'left bottom'}
          w={'100%'}
          h={'40%'}
          src={'/login-ilustration.svg'}
        />
      </Flex>
      <Flex flex={1}>
        <Flex flex={1} p={'15% 20%'} gap={'36px'} flexDirection={'column'}>
          <Flex direction={'column'} gap={'8px'}>
            <Text fontWeight={900} fontFamily={'Arial'} fontSize={36}>
              Welcome Back,
            </Text>
            <Text>Hi enter you detail to login</Text>
          </Flex>
          <XForm
            forms={[
              {
                label: 'Email',
                key: 'email',
                placeholder: 'Email',
                type: 'text',
                value: login_data.email,
                onChange(email: string) {
                  setLoginData({
                    ...login_data,
                    email,
                  });
                },
                onKeyDown(e: any) {
                  if (e.key === 'Enter') {
                    login();
                  }
                },
              },
              {
                label: 'Password',
                key: 'password',
                placeholder: 'Password',
                type: 'password',
                value: login_data.password,
                onChange(password: string) {
                  setLoginData({
                    ...login_data,
                    password,
                  });
                },
                onKeyDown(e: any) {
                  if (e.key === 'Enter') {
                    login();
                  }
                },
              },
            ]}
          />
          <AButton isLoading={loading} onClick={login}>
            Login
          </AButton>
        </Flex>
      </Flex>
    </Flex>
  );
}
