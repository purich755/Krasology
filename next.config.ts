import type { NextConfig } from 'next';

const pages = process.env.GITHUB_PAGES === 'true';
const repo = process.env.PAGES_BASE || '/Krasology';

const config: NextConfig = {
  output: 'export',
  trailingSlash: true,
  images: { unoptimized: true },
  basePath: pages ? repo : '',
  env: { NEXT_PUBLIC_BASE: pages ? repo : '' },
  reactStrictMode: true,
};
export default config;
