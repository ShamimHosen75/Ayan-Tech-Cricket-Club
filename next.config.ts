import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // A separate output folder lets the test suite build several content variants side by side.
  distDir: process.env.NEXT_DIST_DIR || ".next",
  cacheComponents: true,
  partialPrefetching: true,
};

export default nextConfig;
