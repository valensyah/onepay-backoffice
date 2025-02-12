import { setup } from "@/csrf";
import axios from "axios";
import { Admin } from "data-design/src/entity/Admin.entity";
import cookie from "cookie"
import { GetServerSidePropsContext, GetServerSidePropsResult } from "next";
import { useCookies } from "react-cookie";
import { Cookies } from 'react-cookie';
import dotenv from 'dotenv';
import { cookies } from "next/dist/client/components/headers";

dotenv.config();
const cookies_name = process.env.COOKIES_NAME as string;

export function getServerTokenCookie(req: any): string | undefined {
  return req.cookies[cookies_name];
}


export function useTokenCookie() {
  const [cookie, setCookie] = useCookies([cookies_name]);

  function setToken(token: string) {
    setCookie(cookies_name, token, {
      path: "/",
      maxAge: 3600, // 1 hour in seconds
      sameSite: true,
    });
  }

  function removeToken() {
    setCookie(cookies_name, '', {
      path: "/",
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
    setToken, removeToken, getToken, isLoggedIn
  };
}

const page_permission = [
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
  { page: 'Void & Refund', perm: 'DISABLED' },
  { page: 'Watch List', perm: 'DISABLED' }
]

function check_perm(page_name: string, admin: Admin) {
  const permission = page_permission.filter((p) => p.page === page_name)
  const admin_perm = admin?.role?.list_role_permission?.map((p) => { return p.permission.label }) ?? []

  if (permission.length > 0) {
    for (const perm of permission) {
      if (admin_perm.includes(perm.perm)) {
        return true
      }
    }

    return false
  } else { // klo gak ada di list berarti boleh akses secara default
    return true
  }
}

async function _getServerSideProps(req: any, page_name: string): Promise<GetServerSidePropsResult<WithAdminPageProps>> {
  const token = getServerTokenCookie(req);

  if (!token) {

    return NEXT_ERROR_RETURN;
  }

  let admin: Admin;

  try {

    admin = (await axios.get('/profile', {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    })).data;

    if (!check_perm(page_name, admin)) {
      return {
        redirect: {
          destination: '/main',
          permanent: false
        }
      }
    }
  } catch (err: any) {
    return NEXT_ERROR_RETURN;
  }

  if (page_name === 'transaction-detail' || page_name === 'merchant-production' || page_name === 'Merchant Basic') {
    return {
      props: {
        admin,
        cookie: req.headers.cookie,
        merchant_base_url: String(process.env.MERCHANT_BASE_URL)
      }
    }
  }

  return {
    props: {
      admin,
      cookie: req.headers.cookie
    }
  }
}

function getIpFromRequest(req: any): string {
  const forwardedFor = req.headers['x-forwarded-for']

  if (forwardedFor) {
    const ipList = forwardedFor.split(',')
    return ipList[0].trim()
  } else if (req.socket && req.socket.remoteAddress) {
    return req.socket.remoteAddress
  } else {
    return ''
  }
}

export const generateGetServerSideProps = (page_name: string) => {
  const f = async (context: any) => {
    const token = getServerTokenCookie(context);
    if (token) {
      try {
        const ipAddress = getIpFromRequest(context);
        //const roleAdmin =
        const userAgent = context.headers['user-agent'];
        console.log('Mau Lompat')
        // await axios.post('/admin-log', {
        //   page_name,
        //   ipAddress,
        //   userAgent,
        // }, {
        //   headers: {
        //     'Authorization': `Bearer ${token}`
        //   }
        // });
        console.log('lompat nih')
      } catch (err: any) {

        // remove cookie
        const cookies = new Cookies();
        const cookies_name = process.env.COOKIES_NAME || 'kue-egate-backoffice';
        cookies.remove(cookies_name);
        console.log("COOKIES CLEARED");

        return NEXT_ERROR_RETURN;
      }
    }
    return _getServerSideProps(context, page_name);
  };
  const is_dev = process.env.NODE_ENV as string === 'dev';
  return is_dev ? f : setup(f);
}

export async function initAuthorizationToken(token: string) {
  axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
}

export const NEXT_ERROR_RETURN = {
  redirect: {
    destination: '/login',
    permanent: false
  }
};

export interface WithAdminPageProps {
  admin: Admin
  cookie: string
  merchant_base_url?: string
}
