import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // AGENTS.md is maintained by hand; keep `next dev` from editing it.
  agentRules: false,
  experimental: {
    agentUpgrade: false,
  },
};

export default nextConfig;
