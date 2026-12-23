import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // These packages must run as normal Node.js code and must not be bundled,
  // otherwise scans fail with "ReferenceError: b is not defined".
  serverExternalPackages: [
    "playwright",
    "playwright-core",
    "@axe-core/playwright",
    "axe-core",
  ],
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
