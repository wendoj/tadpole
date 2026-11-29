import { readdirSync, readFileSync } from "node:fs";
import { extname, join, relative } from "node:path";
import { parse } from "@babel/parser";

const message =
  "Do not add comments to explain code or justify workarounds. Refactor the code to be self-explanatory using clear naming, smaller functions, or stricter types.";

const skippedDirs = new Set(["node_modules", ".next", "out"]);
const skippedFiles = new Set(["next-env.d.ts"]);
const scriptExtensions = new Set([".ts", ".tsx", ".js", ".jsx", ".mjs", ".cjs"]);

const allowedComment = [
  /^\/ <reference (path|types|lib)=/,
  /^ biome-ignore(-all|-start|-end)? [\w/]+: \S/,
  /^ SPDX-License-Identifier: /,
];

function isAllowed(text) {
  return allowedComment.some((pattern) => pattern.test(text));
}

function* walk(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) {
      if (!skippedDirs.has(entry.name)) yield* walk(path);
    } else if (!skippedFiles.has(entry.name)) {
      yield path;
    }
  }
}

function scriptComments(source) {
  const ast = parse(source, {
    sourceType: "module",
    plugins: ["typescript", "jsx"],
    errorRecovery: false,
  });
  return ast.comments.map((comment) => ({
    text: comment.value,
    line: comment.loc.start.line,
    column: comment.loc.start.column + 1,
  }));
}

function cssComments(source) {
  const comments = [];
  let line = 1;
  let column = 1;
  for (let i = 0; i < source.length; i++) {
    const char = source[i];
    if (char === '"' || char === "'") {
      const end = closingQuote(source, i);
      ({ line, column } = advance(source, i, end, line, column));
      i = end;
    } else if (source.startsWith("/*", i)) {
      const close = source.indexOf("*/", i + 2);
      const end = close < 0 ? source.length - 1 : close + 1;
      comments.push({ text: source.slice(i + 2, close < 0 ? source.length : close), line, column });
      ({ line, column } = advance(source, i, end, line, column));
      i = end;
    } else {
      ({ line, column } = advance(source, i, i, line, column));
    }
  }
  return comments;
}

function closingQuote(source, start) {
  for (let i = start + 1; i < source.length; i++) {
    if (source[i] === "\\") i++;
    else if (source[i] === source[start]) return i;
  }
  return source.length - 1;
}

function advance(source, from, to, line, column) {
  for (let i = from; i <= to; i++) {
    if (source[i] === "\n") {
      line++;
      column = 1;
    } else {
      column++;
    }
  }
  return { line, column };
}

function commentsIn(path, source) {
  const extension = extname(path);
  if (scriptExtensions.has(extension)) return scriptComments(source);
  if (extension === ".css") return cssComments(source);
  return [];
}

const root = process.cwd();
let count = 0;
for (const path of walk(root)) {
  const source = readFileSync(path, "utf8");
  for (const comment of commentsIn(path, source)) {
    if (isAllowed(comment.text)) continue;
    count++;
    const firstLine = comment.text.trim().split("\n")[0];
    console.log(
      `${relative(root, path)}:${comment.line}:${comment.column}: no-comments: ${message}\n    ${firstLine}`,
    );
  }
}

if (count > 0) {
  console.log(`\n${count} comment(s) found.`);
  process.exitCode = 1;
}
