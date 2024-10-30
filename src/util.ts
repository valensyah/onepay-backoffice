import { ToastPosition, UseToastOptions } from "@chakra-ui/react";
import { MenuItems } from "./components/button/UploadButton";

export interface IPagination<T> {
  total: number
  data: T[]
}

export function openExcelBuffer(buffer: any, filename: string = new Date().getTime().toString()) {
  const blob = new Blob([buffer]);
  const link = document.createElement('a');
  link.href = window.URL.createObjectURL(blob);
  link.download = `${filename}.xlsx`;
  link.click();
}

export interface AdminLogData {
  headers: {
    host: string
    connection: string
    'accesscontrol-allow-origin': string
    accept: string
    'secch-ua': string
    'secch-ua-mobile': string
    authorization: string
    useragent: string
    'secch-ua-platform': string
    origin: string
    'secfetch-site': string
    'secfetch-mode': string
    'secfetch-dest': string
    referer: string
    acceptencoding: string
    acceptlanguage: string
    cookie: string
    'ifnone-match': string
  }
  method: string
  url: string
  httpVersion: string
  body: object
  path: string
  protocol: string
  query: object,
  hostname: string
  ip: string
  originalUrl: string
  params: object
}

export function downloadBlob(buffer: string, output_filename?: string) {
  const url = window.URL.createObjectURL(new Blob([buffer]));
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', output_filename ?? 'export.csv'); //or any other extension
  document.body.appendChild(link);
  link.click();
}

export const currencyFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'IDR',
  minimumFractionDigits: 0
});

export const menuData: MenuItems[] = [
  {
    title: 'Virtual Account',
    menu: [
      { name: 'BCA', paymentMethodId: 5, value:'bcava'},
      { name: 'Mandiri', paymentMethodId: 4, value:'mandiriva'},
      { name: 'BNI', paymentMethodId: 1, value: 'bniva' },
    ],
  },
  {
    title: 'E-Wallet',
    menu: [
      { name: 'OVO', paymentMethodId: 6, value:'ovo'},
      { name: 'DANA', paymentMethodId: 7, value:'dana'},
    ],
  },
];

export const defaultErrorToastProps: UseToastOptions = {
  position: "top" as ToastPosition,
  duration: 5000,
  isClosable: true,
  title: 'Error',
  status: 'error',
};

export const defaultSuccessToastProps: UseToastOptions = {
  position: "top" as ToastPosition,
  duration: 5000,
  isClosable: true,
  title: 'Success',
  status: 'success',
};