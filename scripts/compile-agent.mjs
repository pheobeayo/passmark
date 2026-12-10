// Compiles PassMark's agent files from TypeScript (src/agent/) into the plain ES modules
// the browser runtime loads by URL from public/:
//
//   src/agent/site.ts                   -> public/site.js
//   src/agent/site-actions.ts           -> public/site-actions.js
//   src/agent/friendly-errors.ts        -> public/friendly-errors.js
//   src/agent/bridge/bridge-actions.ts  -> public/bridge/bridge-actions.js
//
// Each file is compiled on its own (no bundling), so their imports of each other keep
// working as separate URLs. Type-only imports from src/lib are removed. Type checking is
// done by `npm run typecheck` (tsc), which covers src/agent with the rest of the app.
//
// Usage: node scripts/compile-agent.mjs [--watch]

import * as esbuild from "esbuild";

const ENTRY_POINTS = [
  "src/agent/site.ts",
  "src/agent/site-actions.ts",
  "src/agent/friendly-errors.ts",
  "src/agent/bridge/bridge-actions.ts",
];

const options = {
  entryPoints: ENTRY_POINTS,
  outbase: "src/agent",
  outdir: "public",
  bundle: false,
  format: "esm",
  platform: "browser",
  target: "es2022",
  charset: "utf8",
  logLevel: "info",
  banner: {
    js: "// Generated from src/agent by `npm run agent:compile`. Edit the TypeScript source, not this file.",
  },
};

if (process.argv.includes("--watch")) {
  const context = await esbuild.context(options);
  await context.watch();
  console.log("Watching src/agent for changes…");
} else {
  await esbuild.build(options);
}
