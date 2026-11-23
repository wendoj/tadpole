// A local stand-in for an OpenAI-compatible chat API, for development and end-to-end tests
// without OpenRouter keys. Replies are simple heuristics shaped to each schema, not real
// model output. Usage: node scripts/fake-llm.ts, then set LLM_JOBS_BASE_URL and
// LLM_CV_BASE_URL to http://localhost:8099/ with any two different keys.
import { createServer } from "node:http";

const port = Number(process.env.FAKE_LLM_PORT ?? 8099);

const TYPES: [RegExp, string][] = [
  [/spring (week|insight)|insight/i, "spring_week"],
  [/placement|year in industry/i, "placement"],
  [/off-?cycle/i, "off_cycle_internship"],
  [/intern/i, "summer_internship"],
  [/graduate|new grad|campus/i, "graduate_scheme"],
];
const SKILLS = [
  "python",
  "c++",
  "java",
  "typescript",
  "sql",
  "react",
  "go",
  "rust",
  "linux",
  "statistics",
  "excel",
];

function line(prompt: string, label: string) {
  return prompt.match(new RegExp(`^${label}: (.*)$`, "m"))?.[1] ?? "";
}

function enrichment(prompt: string) {
  const title = line(prompt, "Title");
  const type = TYPES.find(([re]) => re.test(title))?.[1] ?? "not_early_careers";
  return {
    opportunityType: type,
    startSeason: type === "summer_internship" ? "summer-2027" : null,
    durationMonths: type === "placement" ? 12 : type === "summer_internship" ? 3 : null,
    coopTermLengths: [],
    eligibleYears:
      type === "spring_week" ? ["first"] : type === "graduate_scheme" ? ["final", "graduate"] : [],
    gradYearMin: null,
    gradYearMax: null,
    degreeReqs: [],
    rightToWork: "unknown",
    skills: SKILLS.filter((s) => prompt.toLowerCase().includes(s)),
    summary: prompt.split("Posting:")[1]?.trim().slice(0, 600) ?? "",
  };
}

function cv(prompt: string) {
  const text = prompt.toLowerCase();
  const year = Number(prompt.match(/20(2\d)\b/)?.[0] ?? 2025);
  return {
    education: [
      {
        id: "e1",
        institution: prompt.match(/University of [A-Z][a-z]+/)?.[0] ?? "University",
        course: /computer science/i.test(prompt) ? "Computer Science" : "Degree",
        qualification: "BSc",
        startYear: year,
        expectedEnd: null,
        courseLengthYears: 3,
        hasPlacementYear: /year in industry|placement year|sandwich/i.test(prompt),
        coopProgram: false,
        predictedOrAchieved: prompt.match(/\b(2:1|2:2|First)\b/)?.[0] ?? null,
      },
    ],
    yearOfStudy: null,
    gradYear: null,
    skills: SKILLS.filter((s) => text.includes(s)).map((name) => ({ name, evidence: ["x1"] })),
    experience: [
      {
        id: "x1",
        org: "Most recent role",
        role: "Experience from the CV",
        start: null,
        end: null,
        bullets: [],
      },
    ],
    projects: [],
  };
}

function rerank(prompt: string) {
  const [profile = "", ...postings] = prompt.split(/^Posting (j\d+):$/m);
  const results = [];
  for (let i = 0; i < postings.length; i += 2) {
    results.push({ job: postings[i], ...rerankOne(profile, postings[i + 1] ?? "") });
  }
  return { results };
}
function rerankOne(profile: string, posting: string) {
  const shared = SKILLS.filter((s) => posting.toLowerCase().includes(s) && profile.toLowerCase().includes(s));
  return {
    score: Math.min(95, 45 + shared.length * 12),
    matched: shared.slice(0, 3),
    gaps: shared.length ? [] : ["No matching skills listed on the CV"],
    why: shared.length
      ? `You've used ${shared.slice(0, 2).join(" and ")}, which this role asks for.`
      : "Your degree fits the role, but your CV doesn't list the skills it asks for yet.",
    evidence: shared.length ? ["x1"] : [],
  };
}

createServer((req, res) => {
  let raw = "";
  req.on("data", (c) => {
    raw += c;
  });
  req.on("end", () => {
    const body = JSON.parse(raw || "{}");
    const name: string = body.response_format?.json_schema?.name ?? "";
    const prompt: string = body.messages?.at(-1)?.content ?? "";
    const out =
      name === "job_enrichment" ? enrichment(prompt) : name === "cv_extraction" ? cv(prompt) : rerank(prompt);
    res.setHeader("content-type", "application/json");
    res.end(
      JSON.stringify({
        id: "fake",
        object: "chat.completion",
        created: 0,
        model: body.model,
        choices: [
          { index: 0, finish_reason: "stop", message: { role: "assistant", content: JSON.stringify(out) } },
        ],
        usage: { prompt_tokens: Math.ceil(prompt.length / 4), completion_tokens: 50, total_tokens: 0 },
      }),
    );
  });
}).listen(port, () => console.log(`fake llm on :${port}`));
