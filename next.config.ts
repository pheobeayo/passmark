import type { NextConfig } from "next";

// Public agentic-web files that other sites and tools fetch cross-origin
// (tools/agentify-website/references/bundle_and_hosting.md, "Static hosting").
const PUBLIC_AGENT_FILES = [
  "/agent-manifest.json",
  "/passmark.network.json",
  "/links.json",
  "/agent-mcp.json",
  "/.well-known/nsdeploy.json",
  "/.well-known/nsdeploy-agent.json",
];

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async headers() {
    return [
      ...PUBLIC_AGENT_FILES.map((source) => ({
        source,
        headers: [{ key: "Access-Control-Allow-Origin", value: "*" }],
      })),
      {
        // The question bank is public; the bridge and partner sites read it.
        source: "/data/question-bank.json",
        headers: [{ key: "Access-Control-Allow-Origin", value: "*" }],
      },
      {
        source: "/runtime/sandbox-worker.js",
        headers: [
          {
            key: "Content-Security-Policy",
            value: "default-src 'none'; script-src blob:; connect-src 'none'; worker-src 'none'",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
