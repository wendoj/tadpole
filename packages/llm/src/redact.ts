// Removes direct identifiers from CV text before it is sent to an LLM. The result is
// still personal data under UK GDPR; this lowers risk, it does not anonymise.

export type RedactionCounts = { email: number; phone: number; url: number; postcode: number; name: number };

const PATTERNS: [keyof RedactionCounts, RegExp, string][] = [
  ["email", /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, "[email]"],
  ["url", /\b(?:https?:\/\/|www\.)\S+|\b(?:linkedin\.com|github\.com|gitlab\.com)\/\S+/gi, "[link]"],
  ["phone", /(?:\+\d{1,3}[\s.-]?)?(?:\(?\d{2,5}\)?[\s.-]?){2,4}\d{3,4}\b/g, "[phone]"],
  ["postcode", /\b[A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2}\b/gi, "[postcode]"],
];

const escapeRegExp = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const NAME_WORD = /^[A-Z][a-z'’-]+$|^[A-Z]\.?$/;

/** Anonymous users have no account name, so take it from the CV's first line if that line looks like one. */
export function guessName(text: string): string | undefined {
  const first = text
    .split("\n")
    .map((l) => l.trim())
    .find(Boolean);
  if (!first || first.length > 60 || /\d|@|\|/.test(first)) return undefined;
  const words = first.split(/\s+/);
  return words.length >= 2 && words.length <= 4 && words.every((w) => NAME_WORD.test(w)) ? first : undefined;
}

export function redactCv(text: string, opts: { fullName?: string } = {}) {
  const counts: RedactionCounts = { email: 0, phone: 0, url: 0, postcode: 0, name: 0 };
  let out = text;

  const replace = (kinds: (keyof RedactionCounts)[]) => {
    for (const [kind, re, token] of PATTERNS) {
      if (!kinds.includes(kind)) continue;
      out = out.replace(re, (m) => {
        // A run of digits shorter than a phone number is a year range, grade or count.
        if (kind === "phone" && m.replace(/\D/g, "").length < 9) return m;
        counts[kind]++;
        return token;
      });
    }
  };

  // Emails and links first, since they often contain the name.
  replace(["email", "url"]);

  const name = opts.fullName?.trim() || guessName(text);
  if (name) {
    const parts = name.split(/\s+/).filter((p) => p.length >= 3);
    // Single names only match capitalised, so a first name like "Will" doesn't remove the word "will".
    const patterns = [
      new RegExp(`\\b${escapeRegExp(name)}\\b`, "gi"),
      ...parts.map((p) => new RegExp(`\\b${escapeRegExp(p)}\\b`, "g")),
    ];
    for (const re of patterns) {
      out = out.replace(re, () => {
        counts.name++;
        return "[name]";
      });
    }
  }

  replace(["phone", "postcode"]);
  return { text: out, counts };
}
