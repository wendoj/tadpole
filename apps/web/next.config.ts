import type { NextConfig } from "next";

const config: NextConfig = {
  output: "standalone",
  // Workspace packages ship TypeScript source.
  transpilePackages: ["@tadpole/db", "@tadpole/schema", "@tadpole/storage"],
  serverExternalPackages: ["pg"],
  poweredByHeader: false,
  // Type checking runs in CI with `pnpm typecheck`, not during the build.
  typescript: { ignoreBuildErrors: true },
};

export default config;
