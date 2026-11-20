// Writes json/ for consumers outside TypeScript (the Go crawler's contract tests).
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { z } from "zod";
import { ENUMS } from "../src/enums.ts";
import { TaskPayloads } from "../src/tasks.ts";

const out = join(dirname(fileURLToPath(import.meta.url)), "..", "json");
mkdirSync(out, { recursive: true });

const write = (name: string, value: unknown) =>
  writeFileSync(join(out, name), `${JSON.stringify(value, null, 2)}\n`);

write("enums.json", ENUMS);
write("task.job_enrich.json", z.toJSONSchema(TaskPayloads["job_enrich"]));
write("task.job_embed.json", z.toJSONSchema(TaskPayloads["job_embed"]));
console.log(`wrote ${out}`);
