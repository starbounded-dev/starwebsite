import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactCompiler: true,
  devIndicators: false,
  async redirects() {
    // The docs used to be flat .html files.
    return [
      { source: "/docs/index.html", destination: "/docs", permanent: true },
      { source: "/docs/:page([a-z-]+)\\.html", destination: "/docs/:page", permanent: true },
    ];
  },
};

export default nextConfig;
