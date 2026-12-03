import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  allowedDevOrigins: ["127.0.0.1"],
  devIndicators: false,
  serverExternalPackages: [
    "@pm-amm/sdk",
    "@anchor-lang/core",
    "@solana/web3.js",
    "@solana/spl-token",
    "pg",
    "bs58",
  ],
  turbopack: {
    resolveAlias: {
      fs: { browser: "./src/lib/solana/empty-fs.js" },
    },
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
