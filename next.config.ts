import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Stops the dev server from writing its own instruction files into the project.
  agentRules: false,
  experimental: { agentUpgrade: false },
  // The badge covered text at the bottom of phone screens. Problems still open their own panel.
  devIndicators: false,
  turbopack: {
    rules: {
      "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" },
    },
  },
};

export default nextConfig;
