const quoted = (files) => files.map((file) => JSON.stringify(file)).join(" ");

export default {
  "*.go": (files) => [`gofmt -w ${quoted(files)}`, "go vet ./...", "go run ./tools/nocomments"],
  "*.sql": () => "go run ./tools/nocomments",
  "web/**/*.{ts,tsx,js,jsx,mjs,css,json}": (files) => [
    `pnpm --dir web exec biome check --write --no-errors-on-unmatched ${quoted(files)}`,
    "pnpm --dir web exec node scripts/no-comments.mjs",
  ],
};
