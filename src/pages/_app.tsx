import { EmotionCacheProvider } from '@/EmotionCacheProvider'
import '@/styles/globals.css'
// pages/_app.js
import { ChakraProvider } from '@chakra-ui/react'
import { ReCaptchaProvider } from "next-recaptcha-v3";

// 1. Import the extendTheme function
import { extendTheme } from '@chakra-ui/react'
import axios from 'axios'
import Head from 'next/head'

// 2. Extend the theme to include custom colors, fonts, etc
const colors = {
  brand: {
    900: '#1a365d',
    800: '#153e75',
    700: '#2a69ac',
  },
}

const fonts = {
  heading: `'Manrope', sans-serif`,
  body: `'Manrope', sans-serif`,
}

const theme = extendTheme({ colors, fonts });

axios.defaults.baseURL = process.env.NEXT_PUBLIC_BACKEND_URL;
axios.defaults.headers.post['Content-Type'] = 'application/json';
axios.defaults.headers.put['Content-Type'] = 'application/json';
axios.defaults.withCredentials = true;
axios.defaults.headers.common['Access-Control-Allow-Origin'] = '*';

axios.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    config.headers["x-page-url"] = window.location.pathname;
  }
  return config;
});

// 3. Pass the `theme` prop to the `ChakraProvider`
function MyApp({ Component, pageProps }: any) {
  return (
		<EmotionCacheProvider nonce='57512c2269b24147b5305b4ea9cdcda2'>
      
      <ChakraProvider theme={theme}>
        <Head>
          <title>
            { process.env.NEXT_PUBLIC_SYSTEM_NAME ?? 'One-Pay Backoffice' }
          </title>
          <link rel="icon" href={'/favicon.svg'} type="image/icon type"></link>
        </Head>
        <Component {...pageProps} />
      </ChakraProvider>
      
    </EmotionCacheProvider>
  )
}

export default MyApp;
