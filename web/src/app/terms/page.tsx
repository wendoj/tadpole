import type { Metadata } from "next";

export const metadata: Metadata = { title: "Terms" };

const contact = "support@tadpole.work";

export default function Terms() {
  return (
    <article className="prose">
      <h1 className="page-title">Terms of Service</h1>
      <p className="date">Last updated: 30 November 2026</p>
      <p className="intro-text">
        These terms govern your use of tadpole, a job crawler you run on your own computer, and the paid
        hosted feed that keeps it supplied with jobs. tadpole is operated by SNOWPANDA LIMITED, a company
        registered in the United Kingdom (&ldquo;we&rdquo;, &ldquo;us&rdquo;).
      </p>

      <h2>1. Acceptance of terms</h2>
      <p>
        By buying a license or using the hosted feed you agree to these terms and to our{" "}
        <a href="/privacy">Privacy Policy</a>. If you do not agree, do not use the hosted feed.
      </p>

      <h2>2. The open-source software</h2>
      <p>
        The tadpole program is free software under the GNU Affero General Public License v3.0. That license,
        not these terms, governs your use, copying and modification of the program. These terms cover only the
        paid hosted feed and this website.
      </p>

      <h2>3. Eligibility</h2>
      <p>You must be at least 16 years old to buy a license. By buying one you confirm that you are.</p>

      <h2>4. Your license</h2>
      <ul>
        <li>
          One payment gives you access to the hosted feed for as long as we operate it. The feed includes the
          curated employer list crawled around the clock, job history, incremental sync, semantic search, and
          future improvements to these.
        </li>
        <li>
          A license is for one person. You may use it on up to three of your own machines at a time. You may
          not share, resell or sublicense it.
        </li>
        <li>
          Fair use: each machine may sync at most once every 15 minutes. We may throttle or suspend a license
          whose use is far above that of a normal job seeker or appears automated for resale.
        </li>
        <li>
          Keep your license key secret. Rotate it from the license page if you think someone else has it.
        </li>
      </ul>

      <h2>5. Payment and refunds</h2>
      <ul>
        <li>Payments are processed by Stripe. We never see or store your card details.</li>
        <li>A license is a single payment. There is no subscription and nothing renews.</li>
        <li>
          Early-bird prices rise as licenses sell. The price you pay is fixed for your license, and later
          changes do not affect it.
        </li>
        <li>
          You can ask for a full refund within 14 days of purchase by emailing {contact}. After that, refunds
          are not provided except where the law requires them.
        </li>
        <li>A refund or chargeback ends the license.</li>
      </ul>

      <h2>6. Acceptable use</h2>
      <p>You must not:</p>
      <ul>
        <li>use the hosted feed for anything unlawful;</li>
        <li>redistribute or resell feed data, or build a competing job feed from it;</li>
        <li>try to get around machine limits, rate limits or license checks;</li>
        <li>interfere with, probe or overload our servers; or</li>
        <li>use tadpole to send spam or misleading applications to employers.</li>
      </ul>
      <p>We may suspend or end a license that breaks these rules.</p>

      <h2>7. Applications you send</h2>
      <p>
        tadpole sends an application only after you approve it, from a browser on your own computer. You are
        responsible for everything you submit, including answers an AI assistant drafts for you, and for
        following each employer&rsquo;s terms. We are not an employment agency, and we are not affiliated with
        the employers or applicant tracking systems that tadpole reads.
      </p>

      <h2>8. Job data</h2>
      <p>
        Job data comes from employers&rsquo; public job boards. It may be incomplete, wrong or out of date,
        and a posting may close at any time. Check important details with the employer before you rely on
        them.
      </p>

      <h2>9. Changes to the service</h2>
      <p>
        We may change, add or remove parts of the hosted feed, such as which employers are covered. We will
        give advance notice of material changes where we reasonably can.
      </p>

      <h2>10. If the feed shuts down</h2>
      <p>
        &ldquo;Lifetime&rdquo; means for as long as we operate the hosted feed. If we ever close it, we will
        give at least 60 days&rsquo; notice by email and publish the curated employer list and job history so
        you can run the feed yourself with the open-source server.
      </p>

      <h2>11. Intellectual property</h2>
      <p>
        The tadpole name, this website and the curated employer list belong to SNOWPANDA LIMITED or its
        licensors. Your license does not grant any trademark rights. Job postings belong to the employers that
        published them.
      </p>

      <h2>12. Disclaimers and limitation of liability</h2>
      <p>
        The hosted feed is provided &ldquo;as is&rdquo; and &ldquo;as available&rdquo;. We do not promise that
        it will be uninterrupted or error-free, or that any application will lead to an interview or a job.
      </p>
      <p>
        To the fullest extent the law allows, we are not liable for indirect, incidental, special or
        consequential losses, or for loss of profits, data or opportunities. Our total liability for all
        claims is limited to the amount you paid for your license. Nothing in these terms limits liability
        that cannot be limited by law, or your statutory rights as a consumer.
      </p>

      <h2>13. Indemnity</h2>
      <p>
        You agree to compensate SNOWPANDA LIMITED for claims, losses and reasonable legal costs that arise
        from your breach of these terms or from applications you send with tadpole.
      </p>

      <h2>14. Termination</h2>
      <p>
        You can stop using the hosted feed at any time and ask us to delete your data. We may suspend or end a
        license that breaks these terms. Where the breach can be fixed, we will tell you first and give you a
        chance to fix it.
      </p>

      <h2>15. Governing law</h2>
      <p>
        These terms are governed by the laws of England and Wales, and the courts of England and Wales have
        exclusive jurisdiction. If you live elsewhere in the UK, you may also bring a claim in your local
        courts.
      </p>

      <h2>16. Changes to these terms</h2>
      <p>
        We may update these terms. We will email you about material changes before they take effect.
        Continuing to use the hosted feed after that means you accept them.
      </p>

      <h2>17. General</h2>
      <p>
        Neither of us is liable for delays caused by events beyond reasonable control. We may transfer these
        terms as part of a merger, acquisition or sale of assets. You may not transfer your license without
        our written consent. If any part of these terms is found unenforceable, the rest still applies. These
        terms and the Privacy Policy are the whole agreement between us about the hosted feed.
      </p>

      <h2>18. Contact</h2>
      <address>
        SNOWPANDA LIMITED
        <br />
        2nd Floor College House, 17 King Edwards Road, Ruislip, London, HA4 7AE, United Kingdom
        <br />
        <a href={`mailto:${contact}`}>{contact}</a>
      </address>
    </article>
  );
}
