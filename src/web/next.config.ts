import type { NextConfig } from "next";

const config: NextConfig = {
  transpilePackages: ["@kui/core"],
  typedRoutes: true,
};

export default config;
