import type { NextConfig } from "next";

const config: NextConfig = {
  transpilePackages: ["@kui/core"],
  typedRoutes: true,
  agentRules: false,
};

export default config;
