// Finds which ATS each candidate employer uses by trying its slugs against the
// public Greenhouse, Lever and Ashby job-board APIs, and counts UK postings.
// Usage: node seeds/discover.ts > seeds/discovered.csv
import { readFileSync } from "node:fs";

const UK =
  /\b(london|united kingdom|uk|england|scotland|wales|manchester|edinburgh|glasgow|cambridge|oxford|bristol|leeds|birmingham|belfast|cardiff|reading|guildford)\b/i;
const EARLY =
  /\b(intern(ship)?s?|placement|spring (week|insight)|insight|graduate|new grad|co-?op|apprentice(ship)?|summer analyst|off-?cycle|early careers?|campus|university|student)\b/i;

type Posting = { title: string; location: string };
type Probe = { ats: string; url: (slug: string) => string; parse: (body: unknown) => Posting[] };

const probes: Probe[] = [
  {
    ats: "greenhouse",
    url: (s) => `https://boards-api.greenhouse.io/v1/boards/${s}/jobs`,
    parse: (b) =>
      ((b as { jobs?: { title: string; location?: { name?: string } }[] }).jobs ?? []).map((j) => ({
        title: j.title,
        location: j.location?.name ?? "",
      })),
  },
  {
    ats: "lever",
    url: (s) => `https://api.lever.co/v0/postings/${s}?mode=json`,
    parse: (b) =>
      (Array.isArray(b)
        ? (b as { text: string; categories?: { location?: string; allLocations?: string[] } }[])
        : []
      ).map((j) => ({
        title: j.text,
        location: [j.categories?.location, ...(j.categories?.allLocations ?? [])].join(" "),
      })),
  },
  {
    ats: "ashby",
    url: (s) => `https://api.ashbyhq.com/posting-api/job-board/${s}`,
    parse: (b) =>
      (
        (
          b as {
            jobs?: { title: string; location?: string; secondaryLocations?: { location?: string }[] }[];
          }
        ).jobs ?? []
      ).map((j) => ({
        title: j.title,
        location: [j.location, ...(j.secondaryLocations ?? []).map((l) => l.location)].join(" "),
      })),
  },
];

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function probe(p: Probe, slug: string): Promise<Posting[] | null> {
  const res = await fetch(p.url(slug), {
    headers: { "user-agent": "tadpole-bot/0.1 (+https://tadpole.work/bot)" },
    signal: AbortSignal.timeout(15_000),
  }).catch(() => null);
  await sleep(250);
  if (!res?.ok) return null;
  const postings = p.parse(await res.json().catch(() => null));
  return postings.length > 0 ? postings : null;
}

const rows = readFileSync(new URL("./candidates.csv", import.meta.url), "utf8")
  .trim()
  .split("\n")
  .slice(1);
console.log("name,ats_type,board_slug,careers_url,sectors,jobs,uk_jobs,uk_early_jobs");
for (const row of rows) {
  const [name, sectors, slugs] = row.split(",");
  if (!name || !slugs) continue;
  let found = false;
  for (const slug of slugs.split(";")) {
    for (const p of probes) {
      const postings = await probe(p, slug);
      if (!postings) continue;
      const uk = postings.filter((j) => UK.test(j.location));
      const ukEarly = uk.filter((j) => EARLY.test(j.title));
      console.log(`${name},${p.ats},${slug},,${sectors},${postings.length},${uk.length},${ukEarly.length}`);
      found = true;
      break;
    }
    if (found) break;
  }
  if (!found) console.error(`not found on greenhouse/lever/ashby: ${name}`);
}
