import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: ["100.90.51.46"],
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
