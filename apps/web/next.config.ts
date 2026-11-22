import { resolve } from "node:path";
import { loadEnvConfig } from "@next/env";
import type { NextConfig } from "next";

// Next.js only reads .env from apps/web; local settings live in the repo root.
// Deployed containers get real environment variables, which take precedence.
loadEnvConfig(resolve(import.meta.dirname, "../.."), process.env.NODE_ENV !== "production", undefined, true);

const config: NextConfig = {
  output: "standalone",
  transpilePackages: ["@tadpole/db", "@tadpole/schema", "@tadpole/storage", "@tadpole/matching"],
  serverExternalPackages: ["pg"],
  poweredByHeader: false,
  // Type checking runs in CI with `pnpm typecheck`, not during the build.
  typescript: { ignoreBuildErrors: true },
};

export default config;
