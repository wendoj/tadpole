export default {
  extends: ["@commitlint/config-conventional"],
  rules: {
    "scope-enum": [
      2,
      "always",
      [
        "crawl",
        "store",
        "search",
        "discover",
        "cli",
        "seeds",
        "mcp",
        "apply",
        "feed",
        "license",
        "ui",
        "web",
        "bench",
        "lint",
        "tooling",
      ],
    ],
    "body-max-line-length": [2, "always", 200],
  },
};
