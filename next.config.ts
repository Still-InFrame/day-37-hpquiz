import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Character portraits are served from imagekit's CDN (not the Render API).
  images: {
    remotePatterns: [{ protocol: "https", hostname: "ik.imagekit.io" }],
  },
  // A stray package-lock.json at ~/ can make Turbopack pick the wrong workspace
  // root; pin it to this project (see CLAUDE.md gotchas).
  turbopack: { root: __dirname },
};

export default nextConfig;
