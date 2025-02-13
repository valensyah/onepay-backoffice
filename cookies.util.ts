import { setup } from "@/csrf";
import axios from "axios";
import { Admin } from "data-design/src/entity/Admin.entity";
import { GetServerSidePropsResult } from "next";
import { useCookies } from "react-cookie";
import dotenv from "dotenv";
import { parse } from "cookie";
import { jwtDecode } from "jwt-decode";

// Add this at the top of your file
if (!process.env.COOKIES_NAME) {
  console.warn("COOKIES_NAME environment variable is not set");
}

dotenv.config();
const cookies_name = process.env.COOKIES_NAME as string;

export function getServerTokenCookie(req: any): string | undefined {
  console.log("Getting token from request");
  
  if (!req) {
    console.log("No req object found from getServerTokenCookie");
    return undefined;
  }

  // Convert req object depending on environment
  let reqObj;
  if (process.env.NODE_ENV === 'development') {
    console.log("Running in development mode, using req object directly");
    reqObj = req;
  } else {
    console.log("Running in production mode, extracting req object");
    // Parse if string, otherwise use as is
    reqObj = typeof req === 'string' ? JSON.parse(req) : req;
  }

  console.log("Request object found:", reqObj);

  const cookiesName = process.env.COOKIES_NAME;
  console.log("Cookie name being searched for:", cookiesName);

  if (cookiesName && reqObj[cookiesName]) {
    console.log("Found token directly in request object");
    return reqObj[cookiesName];
  }
  if (reqObj.cookie) {
    console.log("Request appears to be headers object, parsing cookie string");
    const parsedCookies = parse(reqObj.cookie);
    return cookiesName ? parsedCookies[cookiesName] : undefined;
  }
  if (reqObj.cookies && cookiesName && reqObj.cookies[cookiesName]) {
    console.log("Found token in req.cookies");
    return reqObj.cookies[cookiesName];
  }
  if (reqObj.headers?.cookie) {
    console.log("Parsing cookies from headers");
    const parsedCookies = parse(reqObj.headers.cookie);
    return cookiesName ? parsedCookies[cookiesName] : undefined;
  }

  console.log("No cookies found in request");
  return undefined;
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
    setCookie(cookies_name, "", {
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
    setToken,
    removeToken,
    getToken,
    isLoggedIn,
  };
}

const page_permission = [
  { page: "Daftar Admin Log", perm: "user" },
  { page: "Daftar Admin", perm: "user" },
  { page: "Daftar AvailablePaymentMethod", perm: "fee-management" },
  { page: "Daftar Card Tracking", perm: "DISABLED" },
  { page: "Daftar Disbursement", perm: "disbursement" },
  { page: "Daftar FDS", perm: "DISABLED" },
  { page: "Daftar GroupRole", perm: "group" },
  { page: "Daftar Konstanta", perm: "constants" },
  { page: "Daftar Merchant Sandbox", perm: "merchant-basic" },
  { page: "Daftar Rekonsiliasi", perm: "DISABLED" },
  { page: "Daftar Role", perm: "role" },
  { page: "Daftar Setting", perm: "constants" },
  { page: "Daftar Settlement", perm: "settlement-final" },
  { page: "Daftar Transaksi", perm: "transaction" },
  //{ page: 'Dashboard', perm: 'dashboard' },
  { page: "Detail Admin", perm: "user" },
  { page: "Detail AvailablePaymentMethod", perm: "fee-management" },
  { page: "Detail GroupRole", perm: "group" },
  { page: "Detail Konstanta", perm: "constants" },
  { page: "Detail Rekonsiliasi", perm: "DISABLED" },
  { page: "Detail Role", perm: "role" },
  { page: "Detail Setting", perm: "constants" },
  { page: "Merchant Basic", perm: "merchant-basic" },
  { page: "merchant-production", perm: "merchant-verified" },
  { page: "Tambah Admin", perm: "user" },
  { page: "Tambah Group Role", perm: "group" },
  { page: "Tambah Konstanta", perm: "constants" },
  { page: "Tambah Merchant Production", perm: "merchant-verified" },
  { page: "Tambah Merchant Sandbox", perm: "merchant-basic" },
  { page: "Tambah Payment Method", perm: "fee-management" },
  { page: "Tambah Rekonsiliasi", perm: "DISABLED" },
  { page: "Tambah Role", perm: "role" },
  { page: "Tambah Settlement", perm: "settlement-final" },
  { page: "transaction-detail", perm: "transaction" },
  { page: "Profit Merchant", perm: "profit" },
  { page: "Saldo", perm: "saldo" },
  { page: "Void & Refund", perm: "DISABLED" },
  { page: "Watch List", perm: "DISABLED" },
];

function check_perm(page_name: string, admin: Admin) {
  const permission = page_permission.filter((p) => p.page === page_name);
  const admin_perm =
    admin?.role?.list_role_permission?.map((p) => {
      return p.permission.label;
    }) ?? [];

  if (permission.length > 0) {
    for (const perm of permission) {
      if (admin_perm.includes(perm.perm)) {
        return true;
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
  let cookies : any = {};

  console.log('Getting server side props');
  console.log('Request:', req);

  if(process.env.NODE_ENV === 'development') {
    cookies = req.req.headers;
  } else {
    cookies = getCookiesFromContext(req) || req
    console.log('Cookies 1:', cookies);
    console.log('Cookies JSON:', JSON.stringify(cookies));
    cookies = JSON.parse(cookies);
    console.log('Cookies 2:', cookies);
    return cookies;
  }

  const token = getServerTokenCookie( req || cookies);


  if (!token) {
    console.log("❌ No token found");
    return NEXT_ERROR_RETURN;
  }

  let admin: Admin;

  try {
    admin = (
      await axios.get("/profile", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })
    ).data;

    if (!check_perm(page_name, admin)) {
      return {
        redirect: {
          destination: "/main",
          permanent: false,
        },
      };
    }
  } catch (err: any) {
    return NEXT_ERROR_RETURN;
  }

  if (
    page_name === "transaction-detail" ||
    page_name === "merchant-production" ||
    page_name === "Merchant Basic"
  ) {
    return {
      props: {
        admin,
        cookie: req.req.headers.cookie,
        merchant_base_url: String(process.env.MERCHANT_BASE_URL),
      },
    };
  }

  return {
    props: {
      admin,
      cookie: req.req.headers.cookie,
    },
  };
}

function getIpFromRequest(req: any): string {
  if (!req || !req.headers) {
    return "";
  }
  const forwardedFor = req.headers["x-forwarded-for"];

  if (forwardedFor) {
    const ipList = forwardedFor.split(",");
    return ipList[0].trim();
  } else if (req.socket && req.socket.remoteAddress) {
    return req.socket.remoteAddress;
  } else {
    return "";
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
        "/admin-log",
        {
          page_name,
          ipAddress,
          userAgent,
          action_category: "PAGE_ACCESS",
          action_status: "SUCCESS",
          request_method: "GET",
          url: `/pages/${page_name.toLowerCase().replace(/ /g, "-")}`,
          ...browserInfo,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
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
        browser: isChrome
          ? "Chrome"
          : isFirefox
          ? "Firefox"
          : isSafari
          ? "Safari"
          : "Other",
        os: isWindows
          ? "Windows"
          : isMac
          ? "MacOS"
          : isLinux
          ? "Linux"
          : "Other",
        device: isMobile ? "Mobile" : "Desktop",
      };
    } catch (error) {
      return {
        browser: "Unknown",
        os: "Unknown",
        device: "Unknown",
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
    let cookies : any = {};
    if(process.env.NODE_ENV === 'development') {
      cookies = context.req
    } else {
      cookies = getCookiesFromContext(context);
    }
    const token = getServerTokenCookie(cookies || context.req);

    if (!token) {
      console.log("No token found");
      return NEXT_ERROR_RETURN;
    }

    try {
      const ipAddress = getIpFromRequest(context.req);
      const userAgent = context.req?.headers["user-agent"] || "";

      // await serverLogger
      //   .logPageAccess({
      //     page_name,
      //     ipAddress,
      //     userAgent,
      //     token,
      //   })
      //   .catch(console.error);

      return await _getServerSideProps(context, page_name);
    } catch (err: any) {
      console.error("Error in getServerSideProps:", err);
      return NEXT_ERROR_RETURN;
    }
  };

  const is_dev = process.env.NODE_ENV === "development";
  return is_dev ? f : setup(f);
};

export async function initAuthorizationToken(token: string) {
  axios.defaults.headers.common["Authorization"] = `Bearer ${token}`;
}

function extractAdminId(token: string): number | undefined {
  try {
    const decoded = jwtDecode<{ data: { admin_id: number } }>(token);
    return decoded.data.admin_id;
  } catch (error) {
    console.error("Error decoding token:", error);
    return undefined;
  }
}

export const NEXT_ERROR_RETURN = {
  redirect: {
    destination: "/login",
    permanent: false,
  },
};

export interface WithAdminPageProps {
  admin: Admin;
  cookie: string;
  merchant_base_url?: string;
}
