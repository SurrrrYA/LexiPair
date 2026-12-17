import type { NextConfig } from "next";

const config: NextConfig = {
  // Keep production builds independent from an open development preview.
  distDir: process.env.NODE_ENV === "production" ? ".next-production" : ".next",
};

export default config;
