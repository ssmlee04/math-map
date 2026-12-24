import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // lib/hash.ts imports from ../scripts, and Turbopack resolves nothing outside its root.
  turbopack: { root: path.join(__dirname, "..") },
};

export default nextConfig;
