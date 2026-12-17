import type { NextConfig } from "next";
import path from "node:path";

const nextConfig: NextConfig = {
  images: {
    unoptimized: true,
  },
  turbopack: {
    root: path.resolve(__dirname),
  },
  outputFileTracingIncludes: {
    "/api/redesign/image": ["./public/products/**/*", "./public/demo/**/*"],
    "/api/**": ["./registry/products.json"],
  },
  // Prevent Next.js dev server from appending boilerplate to the team's AGENTS.md
  agentRules: false,
  experimental: {
    agentUpgrade: false,
  },
} as NextConfig;

export default nextConfig;
