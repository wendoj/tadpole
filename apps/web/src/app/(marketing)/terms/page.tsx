import Link from "next/link";
import { CONTACT, LegalPage, List, OPERATOR, P, Section } from "@/components/marketing/legal-page";

export const metadata = { title: "Terms · tadpole" };

export default function TermsPage() {
  return (
    <LegalPage title="Terms" updated="23 November 2026">
      <Section title="The service">
        <P>
          tadpole is run by {OPERATOR}. It finds early-careers roles on employers' own job boards and matches
          them to your CV. By using tadpole you agree to these terms and to how we handle your data, set out
          in our <Link href="/privacy">privacy notice</Link>.
        </P>
      </Section>

      <Section title="Who can use it">
        <List
          items={[
            "You must be 18 or over.",
            "Only upload your own CV.",
            "Don't try to scrape tadpole, overload it or get around its limits.",
          ]}
        />
      </Section>

      <Section title="What we can and can't promise">
        <P>
          Roles, deadlines and eligibility come from employers' job boards and are read automatically, so they
          can be wrong or out of date. Always check the employer's own page before you apply. A match is our
          estimate of fit, not a promise of an interview or a job. We're not an employer or a recruitment
          agency, and we don't apply to roles for you.
        </P>
      </Section>

      <Section title="Scan and Assist">
        <P>
          Scan, which covers matches, reasons, deadlines, saving and alerts, is free. Assist is an optional
          paid plan that writes cover letters. It starts with a 7-day free trial and needs a card. If you
          don't cancel before the trial ends, it continues monthly at the price shown when you start. You can
          cancel any time in <Link href="/settings">settings</Link>, and Assist then stays on until the end of
          the month you've paid for.
        </P>
      </Section>

      <Section title="Ending things">
        <P>
          You can delete your account at any time in settings. We may suspend an account that breaks these
          terms. We may change or stop the service; if we stop it, we'll tell account holders by email first
          and stop all Assist charges.
        </P>
      </Section>

      <Section title="Liability">
        <P>
          We provide tadpole with reasonable care and skill. We aren't liable for losses caused by errors in
          employers' listings, missed deadlines or decisions employers make. Nothing in these terms limits
          your rights under UK consumer law, or liability that can't legally be limited.
        </P>
      </Section>

      <Section title="Law and contact">
        <P>
          These terms are governed by the law of England and Wales. Questions:{" "}
          <a href={`mailto:${CONTACT}`}>{CONTACT}</a>.
        </P>
      </Section>
    </LegalPage>
  );
}
