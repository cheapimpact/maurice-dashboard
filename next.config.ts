import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // The sidebar's theme toggle sits bottom-left, where the dev indicator would cover it.
  devIndicators: { position: "bottom-right" },
};

export default nextConfig;
