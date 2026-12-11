import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["pdf-lib", "qrcode"],
  devIndicators: false,
};

export default nextConfig;
