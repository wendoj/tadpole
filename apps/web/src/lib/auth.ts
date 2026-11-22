import "server-only";
import { account, linkAnonymousData, session, user, verification } from "@tadpole/db";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { anonymous, magicLink } from "better-auth/plugins";
import { headers } from "next/headers";
import { sendEmail } from "./email";
import { getDb } from "./server";

const google =
  process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
    ? { google: { clientId: process.env.GOOGLE_CLIENT_ID, clientSecret: process.env.GOOGLE_CLIENT_SECRET } }
    : undefined;

function createAuth() {
  return betterAuth({
    appName: "tadpole",
    baseURL: process.env.BETTER_AUTH_URL ?? "http://localhost:3000",
    secret: process.env.BETTER_AUTH_SECRET,
    database: drizzleAdapter(getDb(), { provider: "pg", schema: { user, session, account, verification } }),
    socialProviders: google,
    user: {
      additionalFields: {
        isAnonymous: { type: "boolean", input: false, defaultValue: false },
        ageConfirmedAt: { type: "date", input: false, required: false },
      },
    },
    session: { expiresIn: 60 * 60 * 24 * 30, updateAge: 60 * 60 * 24 },
    plugins: [
      anonymous({
        emailDomainName: "anonymous.tadpole.invalid",
        generateName: () => "Student",
        async onLinkAccount({ anonymousUser, newUser }) {
          const client = await getDb().$client.connect();
          try {
            await linkAnonymousData(client, anonymousUser.user.id, newUser.user.id);
          } finally {
            client.release();
          }
        },
      }),
      magicLink({
        expiresIn: 60 * 15,
        async sendMagicLink({ email, url }) {
          await sendEmail({
            to: email,
            subject: "Your tadpole sign-in link",
            text: `Here's your link to sign in to tadpole. It works once and expires in 15 minutes.\n\n${url}\n\nIf you didn't ask for this, you can ignore it.`,
          });
        },
      }),
      nextCookies(),
    ],
  });
}

let instance: ReturnType<typeof createAuth> | undefined;

/** Created on first use, so next build can load route modules without a database. */
export const getAuth = () => {
  instance ??= createAuth();
  return instance;
};

export type SessionUser = {
  id: string;
  email: string;
  name: string;
  isAnonymous: boolean;
  ageConfirmedAt: Date | null;
};

export async function currentUser(): Promise<SessionUser | null> {
  const s = await getAuth().api.getSession({ headers: await headers() });
  if (!s) return null;
  const u = s.user as typeof s.user & { isAnonymous?: boolean | null; ageConfirmedAt?: Date | null };
  // Feeds the 12-month inactivity deletion (M2 spec §3.3); written at most once a day per user.
  void getDb()
    .$client.query(
      `UPDATE "user" SET last_active_at = now() WHERE id = $1 AND last_active_at < now() - interval '1 day'`,
      [u.id],
    )
    .catch(() => {});
  return {
    id: u.id,
    email: u.email,
    name: u.name,
    isAnonymous: Boolean(u.isAnonymous),
    ageConfirmedAt: u.ageConfirmedAt ?? null,
  };
}
