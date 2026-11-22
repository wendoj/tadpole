import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { resolveFsRoot } from "@tadpole/storage";

export type Email = { to: string; subject: string; text: string };
export type SendEmail = (email: Email) => Promise<void>;

/** Resend's HTTP API when RESEND_API_KEY is set; otherwise writes to .blobs/dev-mail, as the web app does. */
export const sendEmail: SendEmail = async (email) => {
  const key = process.env.RESEND_API_KEY;
  if (key) {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { authorization: `Bearer ${key}`, "content-type": "application/json" },
      body: JSON.stringify({ from: process.env.EMAIL_FROM ?? "tadpole <hello@tadpole.work>", ...email }),
      signal: AbortSignal.timeout(15_000),
    });
    if (!res.ok) throw new Error(`email not sent: HTTP ${res.status}`);
    return;
  }
  if (process.env.NODE_ENV === "production") throw new Error("RESEND_API_KEY is not set");
  const dir = join(resolveFsRoot(process.env.BLOB_FS_ROOT ?? ".blobs"), "dev-mail");
  await mkdir(dir, { recursive: true });
  await writeFile(
    join(dir, `${Date.now()}.txt`),
    `To: ${email.to}\nSubject: ${email.subject}\n\n${email.text}\n`,
  );
};
