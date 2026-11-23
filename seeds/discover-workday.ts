// Checks candidate Workday boards (tenant/dc/site) against the public job search API and
// counts UK and UK early-careers postings, so only boards that answer are seeded. Workday
// may rate-limit across tenants, so requests are 3 s apart and the run stops on a 429.
// Usage: node seeds/discover-workday.ts > /tmp/workday.csv
import { readFileSync } from "node:fs";
import { request } from "node:https";

const UK =
  /\b(london|united kingdom|uk|england|scotland|wales|manchester|edinburgh|glasgow|birmingham|leeds|bristol|belfast|cardiff|northampton|knutsford|canary wharf)\b/i;
const EARLY =
  /\b(intern(ship)?s?|placement|spring (week|insight)|insight|graduate|summer analyst|off-?cycle|early careers?|campus|apprentice(ship)?|industrial)\b/i;
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

// node:https, not fetch: Cloudflare in front of Workday answers 429 to undici's fetch on every
// request, while node:https, curl and Go's client get 200.
function post(url: string, body: string): Promise<{ status: number; text: string } | null> {
  return new Promise((resolve) => {
    const req = request(
      url,
      {
        method: "POST",
        timeout: 20_000,
        headers: {
          "content-type": "application/json",
          accept: "application/json",
          "user-agent": "tadpole-bot/0.1 (+https://tadpole.work/bot)",
          "content-length": Buffer.byteLength(body),
        },
      },
      (res) => {
        let text = "";
        res.setEncoding("utf8");
        res.on("data", (c) => {
          text += c;
        });
        res.on("end", () => resolve({ status: res.statusCode ?? 0, text }));
      },
    );
    req.on("timeout", () => req.destroy());
    req.on("error", () => resolve(null));
    req.end(body);
  });
}

async function page(slug: string, offset: number, searchText = "") {
  const [tenant, dc, site] = slug.split("/");
  const res = await post(
    `https://${tenant}.${dc}.myworkdayjobs.com/wday/cxs/${tenant}/${site}/jobs`,
    JSON.stringify({ appliedFacets: {}, limit: 20, offset, searchText }),
  );
  await sleep(3_000);
  if (res?.status === 429) {
    console.error("Workday returned 429 (rate limited). Stopping; try again in an hour.");
    process.exit(2);
  }
  if (!res || res.status < 200 || res.status >= 300) return null;
  try {
    return JSON.parse(res.text) as {
      total: number;
      jobPostings: { title: string; locationsText?: string }[];
    };
  } catch {
    return null;
  }
}

const rows = readFileSync(new URL("./workday-candidates.csv", import.meta.url), "utf8")
  .trim()
  .split("\n")
  .slice(1);
console.log("name,ats_type,board_slug,careers_url,sectors,total,uk_sampled,uk_early_sampled");
for (const row of rows) {
  const [name, sectors, slugs] = row.split(",");
  if (!name || !slugs) continue;
  let found = false;
  for (const slug of slugs.split(";")) {
    const first = await page(slug, 0);
    if (!first || first.total === undefined) continue;
    const sample = [...first.jobPostings];
    for (const q of ["United Kingdom"]) {
      const p = await page(slug, 0, q);
      if (p) sample.push(...p.jobPostings);
    }
    const uk = sample.filter((j) => UK.test(j.locationsText ?? ""));
    const early = uk.filter((j) => EARLY.test(j.title));
    const [tenant, dc, site] = slug.split("/");
    console.log(
      `${name},workday,${slug},https://${tenant}.${dc}.myworkdayjobs.com/${site},${sectors},${first.total},${uk.length},${early.length}`,
    );
    found = true;
    break;
  }
  if (!found) console.error(`no workday board answered: ${name}`);
}
