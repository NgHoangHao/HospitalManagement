import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // // // allowedDevOrigins: ['10.30.230.86'],
  // // /* config options here */
  // allowedDevOrigins: ['10.70.161.147'],
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
      {
        protocol: "http",
        hostname: "localhost",
        port: "8080",
        pathname: "/uploads/**",
      }
    ],
  }
};

export default nextConfig;
