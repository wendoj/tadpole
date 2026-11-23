import Link from "next/link";
import { CONTACT, LegalPage, List, OPERATOR, P, Section } from "@/components/marketing/legal-page";

export const metadata = { title: "Privacy · tadpole" };

// Every rule here mirrors the code: retention_sweep (spec §3.6, §10), redactCv, and the processors in §10.
export default function PrivacyPage() {
  return (
    <LegalPage title="Privacy" updated="23 November 2026">
      <Section title="Who we are">
        <P>
          tadpole matches UK students to internships, placements, spring weeks and graduate schemes. It is run
          by {OPERATOR}, who is the data controller for the personal data described here. Email{" "}
          <a href={`mailto:${CONTACT}`}>{CONTACT}</a> with any question or request about your data.
        </P>
      </Section>

      <Section title="What we collect">
        <List
          items={[
            "Your CV: the PDF you upload and the text we read from it.",
            "Your profile: the education, experience, projects and skills we take from your CV, plus what you confirm or edit, such as your year of study, right to work, places and the kinds of role you want.",
            "Your account, if you make one: your email address and name, or the details Google shares if you sign in with Google.",
            "What you do on tadpole: roles you save, mark as applied or rate, and clicks through to an employer's application form.",
            "Security data: a session cookie that keeps you signed in, a Cloudflare Turnstile check that you're not a bot, and a keyed hash of your IP address that limits uploads to 3 a day. We can't turn the hash back into your IP address.",
          ]}
        />
        <P>
          We don't use analytics or advertising trackers, and we don't sell your data. Employers never see
          your CV, your profile or your matches. They only see what you send them yourself.
        </P>
      </Section>

      <Section title="Why we use it">
        <P>
          We use your CV and profile to find roles you're eligible for, rank them by fit and explain each
          match, and to email you about new matches and closing deadlines if you turn alerts on. Our lawful
          basis is providing the service you asked for (contract). We use the security data to keep tadpole
          safe from abuse (legitimate interests).
        </P>
        <P>
          Ranking roles by fit is automated. It decides which roles you see first, but it never decides
          anything about you, and no employer sees the results.
        </P>
      </Section>

      <Section title="AI models">
        <P>
          To read your CV and explain why a role fits, we send its text to Claude, a model run by Amazon Web
          Services through Amazon Bedrock in London. Before anything is sent, we remove your name, email,
          phone number, links and postcode. AWS doesn't use what we send to train models and doesn't share it
          with the model's maker.
        </P>
      </Section>

      <Section title="Who processes it for us">
        <List
          items={[
            "Hetzner: the servers that run tadpole and its database, in the EU.",
            "Cloudflare: file storage for CVs (EU), the bot check, and delivery of the website.",
            "Amazon Web Services: the AI models described above.",
            "Resend: sending our emails.",
            "Google: sign-in, only if you choose to sign in with Google.",
            "Stripe: payments, only if you start an Assist trial.",
          ]}
        />
        <P>
          Some of these companies are based in the US. Where your data leaves the UK, it is protected by the
          UK data bridge or the UK's standard contract clauses.
        </P>
      </Section>

      <Section title="How long we keep it">
        <List
          items={[
            "Without an account: your CV, profile and matches are deleted 7 days after you upload.",
            "With an account: we keep your data while you use tadpole. After 11 months without signing in we email you, and after 12 months we delete your account, CV and matches.",
            "An older CV you've replaced is deleted after 30 days.",
            "Email and AI usage logs are deleted after 180 days. They don't contain your CV.",
            "Upload-limit hashes are deleted within 3 days.",
            "Database backups are kept for 14 days, so deleted data can remain in a backup for up to 14 days.",
          ]}
        />
      </Section>

      <Section title="Your rights">
        <P>
          You can download everything we hold about you, and delete your account and all your files, at any
          time from <Link href="/settings">settings</Link>. You can edit your profile there too. You can also
          ask us to correct, restrict or stop using your data by emailing{" "}
          <a href={`mailto:${CONTACT}`}>{CONTACT}</a>. We'll reply within a month.
        </P>
        <P>
          If you're unhappy with how we handle your data, you can complain to the Information Commissioner's
          Office at <a href="https://ico.org.uk/make-a-complaint/">ico.org.uk</a>.
        </P>
      </Section>

      <Section title="Age">
        <P>
          tadpole is only for people aged 18 or over. If we learn that a user is under 18, we delete their
          data.
        </P>
      </Section>

      <Section title="Changes">
        <P>
          If we change how we use your data, we'll update this page and, if you have an account, email you
          before the change takes effect.
        </P>
      </Section>
    </LegalPage>
  );
}
