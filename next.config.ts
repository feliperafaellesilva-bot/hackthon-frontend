import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'fastshopbr.vtexassets.com',
      },
    ],
  },
};

export default nextConfig;
