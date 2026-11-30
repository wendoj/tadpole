import type { Metadata } from "next";

export const metadata: Metadata = { title: "Privacy" };

export default function Privacy() {
  return (
    <section>
      <h1>Privacy</h1>
      <p className="muted">Draft for review before the paid launch.</p>
      <h2>On your machine</h2>
      <p>
        Your CV, profile, answers, applications and screenshots stay in ~/.tadpole on your own computer. They
        are never sent to tadpole. The program sends no telemetry.
      </p>
      <h2>On tadpole&rsquo;s servers</h2>
      <ul>
        <li>Your purchase email, to send your key and sign-in links. Payments are handled by Stripe.</li>
        <li>A hash of your license key, never the key itself.</li>
        <li>
          A keyed hash of each machine&rsquo;s random ID and when it last synced, to apply the machine limit.
        </li>
        <li>
          Semantic search sends your search query text to be turned into a vector. It is not stored or logged.
          Never put CV text in a search.
        </li>
        <li>Request logs with IP addresses, kept for 14 days to stop abuse.</li>
      </ul>
      <p>
        To delete your data, email the address on your receipt. Stripe keeps payment records as the law
        requires.
      </p>
    </section>
  );
}
