const execSync = require("child_process").execSync;

const lastCommitCommand = "git rev-parse HEAD";

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: false,
  swcMinify: true,
  poweredByHeader: false,
  webpack: (config) => {
    config.resolve.fallback = {
      fs: false,
      "react-native-sqlite-storage": false,
    };
    return config;
  },
  async generateBuildId() {
    return execSync(lastCommitCommand).toString().trim();
  },
  env: {
    LIMIT_EXPORT_DATA: process.env.LIMIT_EXPORT_DATA,
    COOKIES_NAME: process.env.COOKIES_NAME,
    NEXT_PUBLIC_RECAPTCHA_SITE_KEY: process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY,
    KUE_NAME: process.env.KUE_NAME,
  },
};

module.exports = nextConfig;
