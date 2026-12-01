import type { Metadata } from "next";

export const metadata: Metadata = { title: "Privacy" };

const contact = "support@tadpole.work";

export default function Privacy() {
  return (
    <article className="prose">
      <h1 className="page-title">Privacy Policy</h1>
      <p className="date">Effective: 30 November 2026</p>
      <p className="intro-text">
        This policy explains what personal data tadpole collects and why. SNOWPANDA LIMITED, a company
        registered in the United Kingdom, is the data controller. We follow the UK GDPR and the Data
        Protection Act 2018.
      </p>

      <h2>1. Data that stays on your computer</h2>
      <p>
        Your CV, profile, form answers, applications and screenshots are stored in ~/.tadpole on your own
        computer. They are never sent to us. The tadpole program sends no telemetry or analytics.
      </p>
      <p>
        If you connect an AI assistant such as Claude, that assistant&rsquo;s provider processes what you
        share with it under its own privacy policy, not this one.
      </p>

      <h2>2. Data we collect</h2>
      <ul>
        <li>
          <strong>Purchase details:</strong> your email address and Stripe&rsquo;s payment reference, to send
          your license key and sign-in links. We never see or store your card details.
        </li>
        <li>
          <strong>License data:</strong> a hash of your license key (never the key itself), its tier and
          status.
        </li>
        <li>
          <strong>Machine data:</strong> a keyed hash of each machine&rsquo;s random ID and when it last
          synced, so we can apply the three-machine limit.
        </li>
        <li>
          <strong>Search text:</strong> semantic search sends your query text to our server to be turned into
          a vector. It is not stored or logged. Do not put CV text in a search.
        </li>
        <li>
          <strong>Request logs:</strong> IP addresses and request times, used to stop abuse.
        </li>
      </ul>
      <p>This website uses no analytics, advertising or tracking cookies.</p>

      <h2>3. Legal basis</h2>
      <ul>
        <li>
          <strong>Contract:</strong> purchase, license and machine data, so we can provide the hosted feed you
          paid for.
        </li>
        <li>
          <strong>Legitimate interests:</strong> request logs and rate limits, to keep the service secure and
          prevent abuse.
        </li>
        <li>
          <strong>Legal obligation:</strong> payment records we must keep for tax and accounting.
        </li>
      </ul>

      <h2>4. Who we share data with</h2>
      <p>
        We never sell your data. We share it only with service providers who process it for us under data
        processing agreements:
      </p>
      <ul>
        <li>Stripe, for payments;</li>
        <li>Resend, for license and sign-in emails;</li>
        <li>Cloudflare, for website hosting and encrypted database backups; and</li>
        <li>our server hosting provider.</li>
      </ul>
      <p>We may also disclose data where the law requires it.</p>

      <h2>5. International transfers</h2>
      <p>
        Some providers process data outside the UK. Where they do, we rely on UK adequacy regulations or the
        ICO&rsquo;s international data transfer agreement or addendum.
      </p>

      <h2>6. Security</h2>
      <p>
        License keys and machine IDs are stored only as hashes. Data is encrypted in transit, and backups are
        encrypted at rest. Access to production systems is restricted.
      </p>

      <h2>7. Retention</h2>
      <ul>
        <li>Purchase and license data: while your license is active, then as long as tax law requires.</li>
        <li>Machine data: until you remove the machine or your license ends.</li>
        <li>Request logs: 14 days.</li>
        <li>Backups: 30 days.</li>
      </ul>
      <p>
        When you ask us to delete your data, we delete or anonymise it within 30 days, except records we must
        keep by law.
      </p>

      <h2>8. Your rights</h2>
      <p>
        You have the right to access, correct, delete, restrict or port your data, and to object to processing
        based on legitimate interests. Email {contact} to use any of these rights. We will reply within one
        month.
      </p>

      <h2>9. Children</h2>
      <p>
        The hosted feed is not for anyone under 16. If we learn we hold data about someone under 16, we will
        delete it.
      </p>

      <h2>10. Automated decisions</h2>
      <p>We make no automated decisions that have legal or similarly significant effects on you.</p>

      <h2>11. Changes to this policy</h2>
      <p>
        We will post changes here with a new effective date, and email license holders about material changes.
      </p>

      <h2>12. Contact and complaints</h2>
      <address>
        SNOWPANDA LIMITED
        <br />
        2nd Floor College House, 17 King Edwards Road, Ruislip, London, HA4 7AE, United Kingdom
        <br />
        <a href={`mailto:${contact}`}>{contact}</a>
      </address>
      <p>
        You can also complain to the Information Commissioner&rsquo;s Office at{" "}
        <a href="https://ico.org.uk">ico.org.uk</a>.
      </p>
    </article>
  );
}
