import Link from "next/link";
import {
  ADDRESS,
  CONTACT,
  ContactDetails,
  LegalPage,
  List,
  OPERATOR,
  P,
  Section,
  Term,
} from "@/components/marketing/legal-page";
export const metadata = { title: "Privacy · tadpole" };
// Every rule here mirrors the code: retention_sweep (spec §3.6, §10), redactCv, and the processors in §10.
export default function PrivacyPage() {
  return (
    <LegalPage title="Privacy Policy" updated="23 November 2026">
      <P>
        tadpole matches UK students to internships, placements, spring weeks and graduate schemes. We take
        your privacy seriously, and a CV holds a lot of personal information. This Privacy Policy explains
        what we collect, how we use it and how we protect it, in line with the UK General Data Protection
        Regulation (UK GDPR) and the Data Protection Act 2018.
      </P>
      <Section title="Data controller">
        <P>
          tadpole is operated by {OPERATOR}, a company registered in the United Kingdom. We are the data
          controller responsible for your personal data.
        </P>
        <List
          items={[
            <Term key="name" label="Company name">
              {OPERATOR}
            </Term>,
            <Term key="address" label="Registered address">
              {ADDRESS}
            </Term>,
          ]}
        />
      </Section>
      <Section title="1. Information we collect">
        <List
          items={[
            <Term key="cv" label="Your CV">
              the PDF you upload and the text we read from it.
            </Term>,
            <Term key="profile" label="Your profile">
              the education, experience, projects and skills we take from your CV, plus what you confirm or
              edit, such as your year of study, right to work, places and the kinds of role you want.
            </Term>,
            <Term key="account" label="Account information">
              if you make an account, your email address and name, or the name, email address and profile
              picture Google shares if you sign in with Google.
            </Term>,
            <Term key="activity" label="Activity on tadpole">
              roles you save, mark as applied or rate, and clicks through to an employer's application form.
            </Term>,
            <Term key="payment" label="Payment information">
              if you start an Assist trial, Stripe collects your card details. We never see or store your full
              card number.
            </Term>,
            <Term key="security" label="Security data">
              a Cloudflare Turnstile check that you're not a bot, and a keyed hash of your IP address that
              limits uploads to 3 a day. We can't turn the hash back into your IP address.
            </Term>,
          ]}
        />
        <P>
          We don't use analytics or advertising trackers. Employers never see your CV, your profile or your
          matches. They only see what you send them yourself.
        </P>
      </Section>
      <Section title="2. Legal basis for processing">
        <P>Under the UK GDPR, we rely on these lawful bases:</P>
        <List
          items={[
            <Term key="contract" label="Performance of a contract">
              we process your CV, profile and activity to provide the service you asked for: finding roles
              you're eligible for, ranking them and, if you subscribe, writing cover letters.
            </Term>,
            <Term key="legitimate" label="Legitimate interests">
              we use security data to keep tadpole safe from abuse, and we use your activity to improve how we
              match roles.
            </Term>,
            <Term key="legal" label="Legal obligation">
              we keep payment records where tax and accounting law requires it.
            </Term>,
          ]}
        />
      </Section>
      <Section title="3. How we use your information">
        <List
          items={[
            <Term key="provide" label="To provide the service">
              to find roles you're eligible for, rank them by fit and explain each match.
            </Term>,
            <Term key="communicate" label="To communicate with you">
              to send sign-in links, important updates about your account and, if you turn alerts on, emails
              about new matches and closing deadlines. You can turn alerts off at any time in{" "}
              <Link href="/settings">settings</Link>.
            </Term>,
            <Term key="improve" label="To improve the service">
              to use the roles you save, rate and apply to to make future matches better.
            </Term>,
            <Term key="security" label="To keep tadpole secure">
              to detect and prevent bots, fraud and abuse.
            </Term>,
          ]}
        />
      </Section>
      <Section title="4. AI models">
        <P>
          To read your CV and explain why a role fits, we send its text to Claude, a model run by Amazon Web
          Services through Amazon Bedrock in AWS's European regions. Before anything is sent, we remove your
          name, email, phone number, links and postcode. AWS doesn't use what we send to train models and
          doesn't share it with the model's maker.
        </P>
      </Section>
      <Section title="5. Cookies">
        <P>
          We only use essential cookies: a session cookie that keeps you signed in, and the cookies the bot
          check needs to work. They are required for tadpole to function and can't be turned off. We don't use
          analytics or advertising cookies.
        </P>
      </Section>
      <Section title="6. Sharing your information">
        <P>
          We do not sell, trade or rent your personal information. We share it only with the service providers
          that help us run tadpole, under data processing agreements:
        </P>
        <List
          items={[
            <Term key="hetzner" label="Hetzner">
              the servers that run tadpole and its database, in the EU.
            </Term>,
            <Term key="cloudflare" label="Cloudflare">
              file storage for CVs (EU), the bot check, and delivery of the website.
            </Term>,
            <Term key="aws" label="Amazon Web Services">
              the AI models described above.
            </Term>,
            <Term key="resend" label="Resend">
              sending our emails.
            </Term>,
            <Term key="google" label="Google">
              sign-in, only if you choose to sign in with Google.
            </Term>,
            <Term key="stripe" label="Stripe">
              payments, only if you start an Assist trial.
            </Term>,
          ]}
        />
        <P>
          We may also disclose your information if the law requires it, or to respond to a valid request from
          a public authority.
        </P>
      </Section>
      <Section title="7. Data security">
        <P>
          We use appropriate technical and organisational measures to protect your personal information,
          including encryption in transit, secure authentication and access controls. No method of sending or
          storing data over the internet is completely secure, so we can't guarantee absolute security.
        </P>
      </Section>
      <Section title="8. International data transfers">
        <P>
          We store your data in the UK and EU. Some of our service providers are based in the US. Where your
          data leaves the UK, it is protected by the UK-US data bridge, the UK's International Data Transfer
          Addendum to the EU standard contractual clauses, or another transfer mechanism recognised by UK law.
        </P>
      </Section>
      <Section title="9. Your rights">
        <P>Under the UK GDPR, you have the right to:</P>
        <List
          items={[
            <Term key="access" label="Access">
              get a copy of the personal data we hold about you. You can download it at any time from{" "}
              <Link href="/settings">settings</Link>.
            </Term>,
            <Term key="rectify" label="Rectification">
              have inaccurate or incomplete data corrected. You can edit your profile in settings.
            </Term>,
            <Term key="erase" label="Erasure">
              have your data deleted. You can delete your account and all your files at any time in settings.
            </Term>,
            <Term key="restrict" label="Restriction of processing">
              ask us to limit how we use your data.
            </Term>,
            <Term key="portability" label="Data portability">
              get your data in a common, machine-readable format. The download in settings is a JSON file.
            </Term>,
            <Term key="object" label="Objection">
              object to processing based on our legitimate interests.
            </Term>,
          ]}
        />
        <P>
          To use any of these rights, email <a href={`mailto:${CONTACT}`}>{CONTACT}</a>. We'll reply within
          one month.
        </P>
      </Section>
      <Section title="10. Data retention">
        <P>We keep your personal data only for as long as we need it:</P>
        <List
          items={[
            "Without an account: your CV, profile and matches are deleted 7 days after you upload.",
            "With an account: we keep your data while you use tadpole. After 11 months without signing in we email you, and after 12 months we delete your account, CV and matches.",
            "When you delete your account, we delete your data straight away.",
            "An older CV you've replaced is deleted after 30 days.",
            "Email and AI usage logs are deleted after 180 days. They don't contain your CV.",
            "Upload-limit hashes are deleted within 3 days.",
            "Database backups are kept for 14 days, so deleted data can remain in a backup for up to 14 days.",
          ]}
        />
      </Section>
      <Section title="11. Age">
        <P>
          tadpole is only for people aged 18 or over. We do not knowingly collect personal data from anyone
          under 18. If we learn that a user is under 18, we delete their data.
        </P>
      </Section>
      <Section title="12. Automated decision-making">
        <P>
          Ranking roles by fit is automated. It decides which roles you see first, but it never decides
          anything about you that has a legal or similarly significant effect, and no employer sees the
          results.
        </P>
      </Section>
      <Section title="13. Changes to this policy">
        <P>
          We may update this Privacy Policy from time to time. We'll post any changes on this page with a new
          date and, if the change affects how we use your data and you have an account, email you before it
          takes effect.
        </P>
      </Section>
      <Section title="14. Contact us">
        <P>If you have any questions or requests about this policy or your data, contact us:</P>
        <ContactDetails />
        <P>
          If you're unhappy with how we handle your data, you can complain to the Information Commissioner's
          Office at <a href="https://ico.org.uk/make-a-complaint/">ico.org.uk</a>.
        </P>
      </Section>
    </LegalPage>
  );
}
