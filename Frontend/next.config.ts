import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: false,
  },
  // Ensure compatibility with Vercel
  output: 'standalone',
  // Handle potential image optimization issues
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
