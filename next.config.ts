import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [],
    unoptimized: true,
  },
  env: {
    // Ensure these are available in server components and API routes
    RESEND_API_KEY: process.env.RESEND_API_KEY,
    BUSINESS_EMAIL: process.env.BUSINESS_EMAIL,
    RESEND_SENDER_EMAIL: process.env.RESEND_SENDER_EMAIL,
  },
  // Allow browser preview for development
  allowedDevOrigins: ['127.0.0.1'],
};

export default nextConfig;
