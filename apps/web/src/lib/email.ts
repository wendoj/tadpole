import "server-only";
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { resolveFsRoot } from "@tadpole/storage";
import { Resend } from "resend";

export type Email = { to: string; subject: string; text: string; html?: string };

const FROM = process.env.EMAIL_FROM ?? "tadpole <hello@tadpole.work>";

/**
 * Sends through Resend when RESEND_API_KEY is set. In development without a key, the
 * message is written to .blobs/dev-mail instead, so magic links never reach a log.
 */
export async function sendEmail(email: Email): Promise<void> {
  const key = process.env.RESEND_API_KEY;
  if (key) {
    const { error } = await new Resend(key).emails.send({ from: FROM, ...email });
    if (error) throw new Error(`email not sent: ${error.message}`);
    return;
  }
  if (process.env.NODE_ENV === "production") throw new Error("RESEND_API_KEY is not set");
  const dir = join(resolveFsRoot(process.env.BLOB_FS_ROOT ?? ".blobs"), "dev-mail");
  await mkdir(dir, { recursive: true });
  await writeFile(
    join(dir, `${Date.now()}.txt`),
    `To: ${email.to}\nSubject: ${email.subject}\n\n${email.text}\n`,
  );
}
