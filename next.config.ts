import type { NextConfig } from "next";

const config: NextConfig = {
  output: "export",            // plain files: no server, no functions
  trailingSlash: true,         // the old site's addresses (leaderboard/, account/ ...)
  poweredByHeader: false,
  env: {
    NEXT_PUBLIC_DEPLOY_TARGET: process.env.DEPLOY_TARGET === "pages" ? "pages" : "vercel",
  },
  webpack(config, { isServer, dev }) {
    // One script for what every page shares and one for the page itself: every file is a request to the host.
    if (!isServer && !dev) {
      config.optimization.runtimeChunk = false;
      config.optimization.splitChunks = { chunks: "all", cacheGroups: { default: false, defaultVendors: false } };
    }
    return config;
  },
};
export default config;
