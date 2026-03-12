import { Flex, Image, Link } from "@chakra-ui/react";
import { useTokenCookie } from "cookies.util";
import { useEffect, useState } from "react";
import { AButton } from "../button/AButton";

interface NavbarProps {}

const LIST_MENU = [{
  label: 'Home',
  url: '/'
}, {
  label: 'Product',
  url: '/product'
}, {
  label: 'Our Services',
  url: '/our-services'
}, {
  label: 'Contact Us',
  url: '/contact-us'
}];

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

export function Navbar(props: NavbarProps) {
  const [has_logged_in, setHasLoggedIn] = useState<boolean>(false);
  const [dashboardUrl, setDashboardUrl] = useState<string>('/main');
  const cookie = useTokenCookie();

  useEffect(() => {
    const token = getClientCookie(cookieName);
    if (token) {
      setHasLoggedIn(true);
      const payload = decodeJWTPayload(token);
      // Partner JWT berisi data.partner_id, admin tidak
      if (payload?.data?.partner_id) {
        setDashboardUrl('/main/partner-dashboard');
      } else {
        setDashboardUrl('/main');
      }
    } else {
      setHasLoggedIn(false);
    }
  }, []);

  return (
    <Flex 
      position={'sticky'}
      top={0}
      left={0}
      w={'100%'}
      bg={'#FFF'}
      align={'center'}
      justify={'space-between'}
      p={'12px 48px'}
      boxShadow={'0px 1px 12px rgba(0, 0, 0, .1)'}>
      <Flex align={'center'}>
        <Link href={'/'}>
          <Image 
            h={'56px'}
            src={'/logo.svg'} />
        </Link>
      </Flex>
      <Flex 
        align={'center'}
        gap={'16px'}>
        { has_logged_in && <>
          <AButton 
            onClick={() => window.location.href = dashboardUrl}
            rightIcon={<Image src={'/icons/arrow-right.svg'} />}>
            Go to Dashboard
          </AButton>
        </> }
        { !has_logged_in && <>
          <AButton 
            onClick={() => window.location.href = '/login'}
            rightIcon={<Image src={'/icons/arrow-right.svg'} />}>
            Sign In
          </AButton>
        </> }
      </Flex>
    </Flex>
  );
}
