import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  images: {
    unoptimized: true,
  },
  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: "https://investment-simulation-website.onrender.com/api/:path*",
      },
    ];
  },
};

export default nextConfig;
