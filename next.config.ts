import type { NextConfig } from "next";
import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  agentRules: false,
};

// Cho phép `next dev` dùng D1 local (binding "DB") qua wrangler/miniflare.
initOpenNextCloudflareForDev();

export default nextConfig;
