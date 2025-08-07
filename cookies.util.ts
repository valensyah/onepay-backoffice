import { setup } from '@/csrf';
import axios from 'axios';
import { Admin } from 'data-design/src/entity/Admin.entity';
import { GetServerSidePropsResult } from 'next';
import { useCookies } from 'react-cookie';
import dotenv from 'dotenv';
import { parse } from 'cookie';
import { jwtDecode } from 'jwt-decode';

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

const page_permission = [
  { page: 'account-binding', perm: 'account-binding' },
  { page: 'admin-log', perm: 'admin-log' },
  { page: 'core-log', perm: 'core-log' },
  { page: 'activity-log', perm: ['admin-log', 'core-log'] },
  { page: 'balance-pg', perm: 'balance-pg' },
  { page: 'admin', perm: 'admin' },
  { page: 'balance-history', perm: 'balance-history' },
  { page: 'merchant-available-balance', perm: 'merchant-available-balance' },
  { page: 'void-refund', perm: 'void-refund' },
  { page: 'constants', perm: 'constants' },
  { page: 'group-role', perm: 'group' },
  { page: 'kyc', perm: 'kyc' },
  { page: 'merchant-basic', perm: 'merchant-basic' },
  { page: 'merchant-verified', perm: 'merchant-verified' },
  { page: 'master-pg', perm: 'master-pg' },
  { page: 'master-channel', perm: 'master-channel' },
  { page: 'setup-biller', perm: 'setup-biller' },
  { page: 'Daftar Admin Log', perm: 'user' },
  { page: 'Daftar Admin', perm: 'user' },
  { page: 'Daftar AvailablePaymentMethod', perm: 'fee-management' },
  { page: 'Daftar Card Tracking', perm: 'DISABLED' },
  { page: 'Daftar Disbursement', perm: 'disbursement' },
  { page: 'Daftar FDS', perm: 'DISABLED' },
  { page: 'Daftar GroupRole', perm: 'group' },
  { page: 'Daftar Konstanta', perm: 'constants' },
  { page: 'Daftar Merchant Sandbox', perm: 'merchant-basic' },
  { page: 'Daftar Rekonsiliasi', perm: 'DISABLED' },
  { page: 'Daftar Role', perm: 'role' },
  { page: 'Daftar Setting', perm: 'constants' },
  { page: 'Daftar Settlement', perm: 'settlement-final' },
  { page: 'Daftar Transaksi', perm: 'transaction' },
  //{ page: 'Dashboard', perm: 'dashboard' },
  { page: 'Detail Admin', perm: 'user' },
  { page: 'Detail AvailablePaymentMethod', perm: 'fee-management' },
  { page: 'Detail GroupRole', perm: 'group' },
  { page: 'Detail Konstanta', perm: 'constants' },
  { page: 'Detail Rekonsiliasi', perm: 'DISABLED' },
  { page: 'Detail Role', perm: 'role' },
  { page: 'Detail Setting', perm: 'constants' },
  { page: 'Merchant Basic', perm: 'merchant-basic' },
  { page: 'merchant-production', perm: 'merchant-verified' },
  { page: 'Tambah Admin', perm: 'user' },
  { page: 'Tambah Group Role', perm: 'group' },
  { page: 'Tambah Konstanta', perm: 'constants' },
  { page: 'Tambah Merchant Production', perm: 'merchant-verified' },
  { page: 'Tambah Merchant Sandbox', perm: 'merchant-basic' },
  { page: 'Tambah Payment Method', perm: 'fee-management' },
  { page: 'Tambah Rekonsiliasi', perm: 'DISABLED' },
  { page: 'Tambah Role', perm: 'role' },
  { page: 'Tambah Settlement', perm: 'settlement-final' },
  { page: 'transaction-detail', perm: 'transaction' },
  { page: 'Profit Merchant', perm: 'profit' },
  { page: 'Saldo', perm: 'saldo' },
  { page: 'Void-Refund', perm: 'void-refund' },
  { page: 'Watch List', perm: 'DISABLED' },
];

function check_perm(page_name: string, admin: Admin) {
  const permission = page_permission.filter((p) => p.page === page_name);
  const admin_perm =
    admin?.role?.list_role_permission?.map((p) => {
      return p.permission.label;
    }) ?? [];

  if (permission.length > 0) {
    for (const perm of permission) {
      if (Array.isArray(perm.perm)) {
        if (perm.perm.some((p) => admin_perm.includes(p))) {
          return true;
        }
      } else {
        if (admin_perm.includes(perm.perm)) {
          return true;
        }
      }
    }

    return false;
  } else {
    // klo gak ada di list berarti boleh akses secara default
    return true;
  }
}

async function _getServerSideProps(
  req: any,
  page_name: string
): Promise<GetServerSidePropsResult<WithAdminPageProps>> {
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

  let admin: Admin;
  try {
    admin = (
      await axios.get('/profile', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })
    ).data;

    if (!check_perm(page_name, admin)) {
      return {
        redirect: {
          destination: '/main',
          permanent: false,
        },
      };
    }

    // Always return in props format
    return {
      props: {
        admin,
        cookie: token, // Use token directly as cookie
        ...(page_name === 'transaction-detail' ||
        page_name === 'merchant-production' ||
        page_name === 'Merchant Basic'
          ? { merchant_base_url: String(process.env.MERCHANT_BASE_URL) }
          : {}),
      },
    };
  } catch (err: any) {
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

interface LogParams {
  page_name: string;
  ipAddress: string;
  userAgent: string;
  token: string;
}

export const serverLogger = {
  async logPageAccess({ page_name, ipAddress, userAgent, token }: LogParams) {
    try {
      const browserInfo = this.parseBrowserInfo(userAgent);
      await axios.post(
        '/admin-log',
        {
          page_name,
          ipAddress,
          userAgent,
          action_category: 'PAGE_ACCESS',
          action_status: 'SUCCESS',
          request_method: 'GET',
          url: `/pages/${page_name.toLowerCase().replace(/ /g, '-')}`,
          ...browserInfo,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          timeout: 5000, // 5 second timeout
        }
      );

      return true;
    } catch (error) {
      console.error(`Failed to log page access for ${page_name}:`, error);
      return false;
    }
  },

  parseBrowserInfo(userAgent: string) {
    try {
      const isChrome = /chrome/i.test(userAgent);
      const isFirefox = /firefox/i.test(userAgent);
      const isSafari = /safari/i.test(userAgent);
      const isWindows = /windows/i.test(userAgent);
      const isMac = /macintosh/i.test(userAgent);
      const isLinux = /linux/i.test(userAgent);
      const isMobile = /mobile/i.test(userAgent);

      return {
        browser: isChrome ? 'Chrome' : isFirefox ? 'Firefox' : isSafari ? 'Safari' : 'Other',
        os: isWindows ? 'Windows' : isMac ? 'MacOS' : isLinux ? 'Linux' : 'Other',
        device: isMobile ? 'Mobile' : 'Desktop',
      };
    } catch (error) {
      return {
        browser: 'Unknown',
        os: 'Unknown',
        device: 'Unknown',
      };
    }
  },
};

function getCookiesFromContext(context: any) {
  if (!context.headers || !context.headers.cookie) {
    console.log('No cookies found');
    return {};
  }

  const cookies = parse(context.headers.cookie);
  console.log('Extracted Cookies:', cookies);

  return cookies;
}

export const generateGetServerSideProps = (page_name: string) => {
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

      await serverLogger
        .logPageAccess({
          page_name,
          ipAddress,
          userAgent,
          token,
        })
        .catch(console.error);

      return await _getServerSideProps(context, page_name);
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

function extractAdminId(token: string): number | undefined {
  try {
    const decoded = jwtDecode<{ data: { admin_id: number } }>(token);
    return decoded.data.admin_id;
  } catch (error) {
    console.error('Error decoding token:', error);
    return undefined;
  }
}

export const NEXT_ERROR_RETURN = {
  redirect: {
    destination: '/login',
    permanent: false,
  },
};

export interface WithAdminPageProps {
  admin: Admin;
  cookie: string;
  merchant_base_url?: string;
}
