import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Ensures Turbopack/webpack can resolve chart.js from client chart components
  transpilePackages: ["chart.js"],
};

export default nextConfig;
