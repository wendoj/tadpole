import type { Metadata } from "next";

export const metadata: Metadata = { title: "Terms" };

export default function Terms() {
  return (
    <section>
      <h1>Terms</h1>
      <p className="muted">Draft for review before the paid launch.</p>
      <h2>The software</h2>
      <p>
        The tadpole program is free software under the GNU Affero General Public License v3.0. These terms
        cover only the paid hosted feed.
      </p>
      <h2>What a license gives you</h2>
      <p>
        One payment gives you access to the hosted feed for as long as tadpole runs: the curated employer list
        crawled around the clock, job history, incremental sync, semantic search and future updates to these.
        A license may be used on up to three of your own machines at a time, with one sync every 15 minutes
        per machine. Licenses are for one person and may not be shared or resold.
      </p>
      <h2>If the feed shuts down</h2>
      <p>
        If the hosted feed ever closes, the curated employer list and the job history will be published so you
        can run the feed yourself with the open-source server.
      </p>
      <h2>Applications you send</h2>
      <p>
        tadpole only sends an application after you approve it, in a browser on your own computer. You are
        responsible for what you submit and for following each employer&rsquo;s terms. Job data comes from
        employers&rsquo; public job boards and may be wrong or out of date.
      </p>
      <h2>Refunds</h2>
      <p>A refund or chargeback ends the license.</p>
    </section>
  );
}
