import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // allowedDevOrigins: ['10.30.230.86'],
  /* config options here */
  allowedDevOrigins: ['192.168.1.181', '192.168.1.50', '192.168.1.10', '10.30.220.221', '100.103.62.14', '10.70.161.147'],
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
      },
      {
        protocol: "http",
        hostname: "192.168.1.181",
        port: "8080",
        pathname: "/uploads/**",
      },
      {
        protocol: "http",
        hostname: "192.168.1.50",
        port: "8080",
        pathname: "/uploads/**",
      },
      {
        protocol: "http",
        hostname: "192.168.1.10",
        port: "8080",
        pathname: "/uploads/**",
      },
      {
        protocol: "http",
        hostname: "10.30.220.221",
        port: "8080",
        pathname: "/uploads/**",
      },
      {
        protocol: "http",
        hostname: "100.103.62.14",
        port: "8080",
        pathname: "/uploads/**",
      }
    ],
  }
};

export default nextConfig;
