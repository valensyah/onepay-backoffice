import { Box, Flex } from '@chakra-ui/react';
import { Admin } from 'data-design/src/entity/Admin.entity';
import { initAuthorizationToken, useTokenCookie } from 'cookies.util';
import { NavbarAuth } from './components/navbar/NavbarAuth';
import { Sidebar } from './components/sidebar/Sidebar';

interface TemplateAuthProps {
  children?: any
  admin: Admin
  bgHeight?: number | string
}

export function TemplateAuth(props: TemplateAuthProps) {
  const cookie = useTokenCookie();
  initAuthorizationToken(cookie.getToken());

  return (
    <Flex
      direction={'column'}
      h={'100vh'}
      bg={'#f0f4f7'}>
      {/* <NavbarAuth admin={props.admin} /> */}
      <Flex
        flex={1}
        overflow={'auto'}
        w={'100%'}>
        <Sidebar admin={props.admin} />
        <Flex
          direction={'column'}
          position={'relative'}
          flex={1}
          h={'100%'}
          maxH={'100%'}
          minH={'100%'}
          p={'1.5em 3em'}
          overflowY={'auto'}>
          <Box
            position={'absolute'}
            top={0}
            left={0}
            zIndex={0}
            w={'100%'}
            h={props.bgHeight ?? '190px'}
            // bgGradient={'linear-gradient(95.08deg, rgba(15, 79, 127, 1) 2.49%, rgba(58, 183, 215, 0.75) 97.19%)'} 
            />
          <Box
            zIndex={9}>
            { props.children }
          </Box>
        </Flex>
      </Flex>
    </Flex>
  );
}
