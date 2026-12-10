import path from "node:path";
import type { NextConfig } from "next";

/**
 * The UPKP app: Maurice's Study section on its own, as a static site that installs to an iPhone's
 * Home Screen and works offline. Its pages live here; the screens and components come from ../src.
 * Build with `npm run build:upkp` (output in upkp/out), never with a bare `next build` in this folder.
 */
const nextConfig: NextConfig = {
  output: "export",
  // Pages become study/plan/index.html, which every static host serves without extra rules.
  trailingSlash: true,
  // A static site has no image optimizer; serve images as-is (Maurice's avatar is already small).
  images: { unoptimized: true },
  // Resolve ../src and the shared node_modules from the repository root.
  turbopack: { root: path.join(__dirname, "..") },
  devIndicators: { position: "bottom-right" },
};

export default nextConfig;
