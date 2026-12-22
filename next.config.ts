import type { NextConfig } from 'next';

// Plain HTML per route in out/, served by any static host. There is no image server in an export, so
// portraits are prepared as WebP by 3d/portraits.mjs and used as they are.
const nextConfig: NextConfig = {
  output: 'export',
  reactStrictMode: true,
  images: { unoptimized: true },
};

export default nextConfig;
