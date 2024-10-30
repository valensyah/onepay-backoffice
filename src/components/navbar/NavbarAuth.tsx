import { Flex, Image, Link, Skeleton, Text } from "@chakra-ui/react";
import axios from "axios";
import { Admin } from "data-design/src/entity/Admin.entity";
import { useTokenCookie } from "cookies.util";
import { useEffect, useState } from "react";
import { currencyFormatter } from "../input-number";
import { ProfileFloatingCard } from "../profile-floating-card/ProfileFloatingCard";

interface NavbarAuthProps {
  admin: Admin
}

export function NavbarAuth(props: NavbarAuthProps) {
  const cookie = useTokenCookie();
  const [show_floating_profile, setShowFloatingProfile] = useState<boolean>(false);

  function logout() {
    cookie.removeToken();
    location.href = '/';
  }

  return (
    <Flex 
      zIndex={999}
      w={'100%'}
      bg={'#FFF'}
      alignItems={'center'}
      justify={'space-between'}
      p={'12px 48px'}
      boxShadow={'0px 1px 12px rgba(0, 0, 0, .1)'}>
      <Flex 
        justify={'space-between'}
        align={'center'}
        w={'100%'}
        gap={'48px'}>
        <Flex 
          align={'center'}
          gap={'12px'}>
          <Link href={'/'}>
            <Image 
              h={'56px'}
              src={'/logo.svg'} />
          </Link>
        </Flex>
        <Flex 
          align={'center'}
          gap={'12px'}
          cursor={'pointer'}
          position={'relative'}
          onMouseOver={() => setShowFloatingProfile(true)}
          onMouseLeave={() => setShowFloatingProfile(false)}>
          <Flex 
            direction={'column'}
            align={'flex-end'}>
            <Text
              fontSize={'.9em'}>
              { props.admin.name }
            </Text>
            <Text fontWeight={700}>
              { props.admin.role?.name ?? '' }
            </Text>
          </Flex>
          <Image 
            h={'36px'}
            w={'36px'}
            borderRadius={999}
            bg={'#EEE'}
            objectFit={'cover'} />
          <Image 
            h={'18px'}
            objectFit={'contain'}
            src={'/icons/icon-arrow-down.svg'} />
          { show_floating_profile && <Flex 
            position={'absolute'}
            top={'100%'}
            w={'180px'}
            right={0}
            pt={'12px'}>
            <ProfileFloatingCard onLogout={logout} />
          </Flex> }
        </Flex>
      </Flex>
    </Flex>
  );
}
