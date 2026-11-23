import Link from "next/link";
import {
  ContactDetails,
  LegalPage,
  List,
  OPERATOR,
  P,
  Section,
  Term,
} from "@/components/marketing/legal-page";
export const metadata = { title: "Terms · tadpole" };
export default function TermsPage() {
  return (
    <LegalPage title="Terms of Service" updated="23 November 2026">
      <P>
        These Terms of Service ("Terms") govern your use of tadpole, a service that finds early-careers roles
        on employers' own job boards and matches them to your CV. tadpole is operated by {OPERATOR}, a company
        registered in the United Kingdom ("we", "us").
      </P>
      <Section title="1. Acceptance of terms">
        <P>
          By using tadpole, you agree to these Terms and to our <Link href="/privacy">Privacy Policy</Link>.
          If you don't agree with any part of these Terms, you must not use tadpole.
        </P>
      </Section>
      <Section title="2. Accounts">
        <P>
          You can upload a CV and see matches without an account. To keep your matches, save roles or get
          alerts, you need an account, which you create with Google or an email sign-in link.
        </P>
        <P>
          You are responsible for keeping access to your account secure and for everything that happens under
          it. Tell us straight away if you think someone else is using your account.
        </P>
      </Section>
      <Section title="3. Eligibility">
        <P>You must be 18 or over to use tadpole. By using it, you confirm that you meet this requirement.</P>
      </Section>
      <Section title="4. Your responsibilities">
        <P>You agree not to:</P>
        <List
          items={[
            "upload a CV that isn't yours, or information you don't have the right to share",
            "use tadpole for any unlawful purpose or in breach of these Terms",
            "scrape tadpole, or use bots or other automated systems to access it",
            "overload tadpole, interfere with how it works, or get around its limits",
            "try to gain unauthorised access to other users' accounts or any part of our systems",
            "reverse engineer, decompile or disassemble any part of tadpole",
          ]}
        />
        <P>We may suspend or close your account if you break these Terms.</P>
      </Section>
      <Section title="5. Your content">
        <P>
          You keep ownership of your CV, your profile and anything else you give us. You give us a
          non-exclusive, royalty-free licence to store, process and display that content only to provide and
          improve tadpole. The licence ends when you delete the content or your account, except for copies
          that remain in backups for the period set out in our Privacy Policy.
        </P>
        <P>
          Cover letters that Assist writes for you are yours to use. You're responsible for checking them
          before you send them to an employer.
        </P>
      </Section>
      <Section title="6. Job listings and matches">
        <P>
          Roles, deadlines and eligibility come from employers' job boards and are read automatically, so they
          can be wrong or out of date. Always check the employer's own page before you apply. A match is our
          estimate of fit, not a promise of an interview or a job. We're not an employer or a recruitment
          agency, and we don't apply to roles for you.
        </P>
      </Section>
      <Section title="7. Payment and subscriptions">
        <P>
          Scan, which covers matches, reasons, deadlines, saving and alerts, is free. Assist is an optional
          paid plan that writes cover letters. Payments are processed securely by Stripe.
        </P>
        <List
          items={[
            <Term key="trial" label="Free trial">
              Assist starts with a 7-day free trial and needs a card. If you don't cancel before the trial
              ends, it continues monthly at the price shown when you start.
            </Term>,
            <Term key="renewal" label="Renewal">
              your subscription renews automatically each month until you cancel.
            </Term>,
            <Term key="cancel" label="Cancellation">
              you can cancel at any time in <Link href="/settings">settings</Link>. Assist then stays on until
              the end of the month you've paid for.
            </Term>,
            <Term key="refunds" label="Refunds">
              we don't give refunds for part-months, except where the law requires it.
            </Term>,
            <Term key="pricing" label="Price changes">
              we may change our prices. We'll tell you in advance, and a new price only applies from your next
              renewal.
            </Term>,
          ]}
        />
      </Section>
      <Section title="8. Changes to the service">
        <P>
          We may change, suspend or stop any part of tadpole. Where we reasonably can, we'll tell you in
          advance about changes that affect you. If we stop the service, we'll tell account holders by email
          first and stop all Assist charges.
        </P>
      </Section>
      <Section title="9. Intellectual property">
        <P>
          All intellectual property rights in tadpole, including its software, design, text, graphics and
          logos, belong to {OPERATOR} or our licensors. These Terms don't give you any right to use our name,
          logos or other brand features without our written permission.
        </P>
      </Section>
      <Section title="10. Disclaimers and limitation of liability">
        <P>
          We provide tadpole with reasonable care and skill. Apart from that, tadpole is provided "as is" and
          "as available". We don't promise that it will be uninterrupted or error-free, or that listings from
          employers are accurate or complete.
        </P>
        <P>
          To the extent the law allows, {OPERATOR} is not liable for losses caused by errors in employers'
          listings, missed deadlines or decisions employers make, or for any indirect or consequential loss.
          Our total liability to you for all claims is limited to the amount you paid us in the 12 months
          before the claim.
        </P>
        <P>
          Nothing in these Terms limits your rights under UK consumer law, or any liability that can't legally
          be limited, such as for death or personal injury caused by our negligence, or for fraud.
        </P>
      </Section>
      <Section title="11. Indemnification">
        <P>
          You agree to compensate {OPERATOR} for claims, losses and reasonable legal costs that arise because
          you broke these Terms or someone else's rights, for example by uploading a CV that isn't yours.
        </P>
      </Section>
      <Section title="12. Termination">
        <P>
          You can delete your account at any time in settings. We may suspend or close your account if you
          break these Terms, subject to applicable law. When your account ends, your right to use tadpole ends
          and we delete your data as set out in our Privacy Policy.
        </P>
      </Section>
      <Section title="13. Governing law and disputes">
        <P>
          These Terms are governed by the law of England and Wales. Any dispute about them or your use of
          tadpole is subject to the courts of England and Wales. If you live in Scotland or Northern Ireland,
          you can also bring a claim in your local courts.
        </P>
      </Section>
      <Section title="14. Changes to these terms">
        <P>
          We may change these Terms. If we make a material change, we'll tell account holders by email or with
          a notice on tadpole before it takes effect. If you keep using tadpole after the change, you accept
          the new Terms. If you don't agree, you must stop using tadpole.
        </P>
      </Section>
      <Section title="15. Events outside our control">
        <P>
          We're not responsible for any failure or delay in meeting our obligations caused by events beyond
          our reasonable control, such as natural disasters, war, pandemics, strikes, or failures of the
          internet or of our service providers.
        </P>
      </Section>
      <Section title="16. Assignment">
        <P>
          We may transfer these Terms to another organisation, for example as part of a merger or sale of our
          business. We'll tell you if this happens, and it won't reduce your rights. You may not transfer
          these Terms without our written consent.
        </P>
      </Section>
      <Section title="17. Severability">
        <P>
          If any part of these Terms is found to be invalid or unenforceable, the rest stays in full force and
          effect.
        </P>
      </Section>
      <Section title="18. Entire agreement">
        <P>
          These Terms, together with our Privacy Policy, are the entire agreement between you and {OPERATOR}{" "}
          about your use of tadpole.
        </P>
      </Section>
      <Section title="19. Contact us">
        <P>If you have any questions about these Terms, contact us:</P>
        <ContactDetails />
      </Section>
    </LegalPage>
  );
}
