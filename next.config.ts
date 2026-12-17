import type { NextConfig } from "next";
import path from "node:path";

const nextConfig: NextConfig = {
  images: {
    unoptimized: true,
  },
  turbopack: {
    root: path.resolve(__dirname),
  },
  // Prevent Next.js from appending boilerplate to the team's AGENTS.md
  agentRules: false,
  experimental: {
    agentUpgrade: false,
  },
} as NextConfig;

export default nextConfig;
