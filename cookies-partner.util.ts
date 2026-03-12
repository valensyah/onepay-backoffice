import { setup } from '@/csrf';
import axios from 'axios';
import { GetServerSidePropsResult } from 'next';
import { useCookies } from 'react-cookie';
import dotenv from 'dotenv';
import { parse } from 'cookie';
import { PartnerManagement } from 'data-design/src/entity/PartnerManagement.entity';

// Add this at the top of your file
if (!process.env.COOKIES_NAME) {
  console.warn('COOKIES_NAME environment variable is not set');
}

dotenv.config();
const cookies_name = process.env.COOKIES_NAME as string;

export function getServerTokenCookie(req: any): string | undefined {
  console.log('Getting token from request');

  if (!req) {
    console.log('No req object found from getServerTokenCookie');
    return undefined;
  }

  // Return token directly if it exists at root level
  const cookiesName = process.env.COOKIES_NAME as string;
  if (cookiesName && req[cookiesName]) {
    console.log('Found token directly in request object');
    return req[cookiesName];
  }

  // No need for environment check or parsing since we already have the cookie
  // Just return it if it exists
  const token = req?.[cookiesName];
  if (token) {
    return token;
  }

  // Only if direct access fails, try other methods
  let cookieString = req.cookie || req.headers?.cookie;
  if (cookieString) {
    console.log('Parsing cookie string');
    const parsedCookies = parse(cookieString);
    return parsedCookies[cookiesName];
  }

  console.log('No cookies found in request');
  return undefined;
}

export function useTokenCookie() {
  const [cookie, setCookie] = useCookies([cookies_name]);

  function setToken(token: string) {
    setCookie(cookies_name, token, {
      path: '/',
      maxAge: 3600, // 1 hour in seconds
      sameSite: true,
    });
  }

  function removeToken() {
    setCookie(cookies_name, '', {
      path: '/',
      maxAge: 0,
      sameSite: true,
    });
  }

  function getToken(): string {
    return cookie[cookies_name];
  }

  function isLoggedIn(): boolean {
    return getToken() ? true : false;
  }

  return {
    setToken,
    removeToken,
    getToken,
    isLoggedIn,
  };
}


async function _getServerSideProps(
  req: any,
): Promise<GetServerSidePropsResult<WithPartnerPageProps>> {
  let cookies: any = {};

  console.log('Getting server side props');

  // Simplify cookie extraction
  if (process.env.NODE_ENV === 'development') {
    cookies = req.req.headers;
  } else {
    // In production, pass the direct cookie object if available
    cookies = req.req || req;
  }

  const token = getServerTokenCookie(cookies);

  if (!token) {
    console.log('❌ No token found');
    return NEXT_ERROR_RETURN;
  }

  let partner: PartnerManagement;
  try {
    partner = (
      await axios.get('/profile-partner', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })
    ).data;

    // Always return in props format
    return {
      props: {
        partner,
        cookie: token, // Use token directly as cookie
      },
    };
  } catch (err: any) {
    if (err.response.status === 401){
      return NEXT_ERROR_NOT_FOUND_PARTNER;
    }
    return NEXT_ERROR_RETURN;
  }
}

function getIpFromRequest(req: any): string {
  if (!req || !req.headers) {
    return '';
  }
  const forwardedFor = req.headers['x-forwarded-for'];

  if (forwardedFor) {
    const ipList = forwardedFor.split(',');
    return ipList[0].trim();
  } else if (req.socket && req.socket.remoteAddress) {
    return req.socket.remoteAddress;
  } else {
    return '';
  }
}

function getCookiesFromContext(context: any) {
  if (!context.headers || !context.headers.cookie) {
    console.log('No cookies found');
    return {};
  }

  const cookies = parse(context.headers.cookie);
  console.log('Extracted Cookies:', cookies);

  return cookies;
}

export const generatePartnerGetServerSideProps = () => {
  const f: any = async (context: any) => {
    console.log('Generating getServerSideProps');
    let cookies: any = {};
    let reqObject: any;

    if (process.env.NODE_ENV === 'development') {
      reqObject = context.req;
      cookies = context.req;
    } else {
      reqObject = context;
      cookies = getCookiesFromContext(context);
    }

    const token = getServerTokenCookie(cookies || reqObject);

    if (!token) {
      console.log('No token found');
      return NEXT_ERROR_RETURN;
    }

    try {
      const ipAddress =
        process.env.NODE_ENV === 'development'
          ? getIpFromRequest(reqObject)
          : getIpFromRequest(context);

      // Get user agent based on environment
      const userAgent =
        process.env.NODE_ENV === 'development'
          ? reqObject?.headers['user-agent'] || ''
          : context?.headers?.['user-agent'] || reqObject?.['user-agent'] || '';

      console.log('IP Address:', ipAddress);
      console.log('User Agent:', userAgent);

      return await _getServerSideProps(context);
    } catch (err: any) {
      console.error('Error in getServerSideProps:', err);
      return NEXT_ERROR_RETURN;
    }
  };

  const is_dev = process.env.NODE_ENV === 'development';
  return is_dev ? f : setup(f);
};

export async function initAuthorizationToken(token: string) {
  axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
}

export const NEXT_ERROR_RETURN = {
  redirect: {
    destination: '/login',
    permanent: false,
  },
};

export const NEXT_ERROR_NOT_FOUND_PARTNER = {
  redirect: {
    destination: '/404',
    permanent: false,
  },
};

export interface WithPartnerPageProps {
  partner: PartnerManagement;
  cookie: string;
}
