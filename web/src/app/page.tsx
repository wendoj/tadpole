const tiers = [
  { seats: "First 25", price: "£49" },
  { seats: "Next 50", price: "£79" },
  { seats: "After that", price: "£129" },
];

const faq = [
  {
    q: "What does lifetime mean?",
    a: "Feed access and updates for as long as tadpole runs, under fair use. If the hosted feed ever shuts down, the seed list and job history are published so you can host it yourself.",
  },
  {
    q: "Is the crawler really free?",
    a: "Yes. The binary is AGPL-3.0 and does everything locally. Paying only unlocks the hosted feed.",
  },
  { q: "Where does my CV go?", a: "Nowhere. It stays on your machine, and your own AI agent reads it." },
  {
    q: "Does it solve CAPTCHAs?",
    a: "No. Applications are submitted in a visible browser on your machine, and you solve any challenge yourself.",
  },
  {
    q: "Which job boards?",
    a: "Greenhouse, Lever, Ashby and Workday, read from employers' own public APIs.",
  },
];

export default function Home() {
  return (
    <>
      <section>
        <h1>An open-source job crawler your AI agent can drive.</h1>
        <p className="muted">
          Crawl employers&rsquo; own job boards on your machine, search them from Claude over MCP, and apply
          with your approval.
        </p>
        <pre>go install github.com/wendoj/tadpole/cmd/tadpole@latest</pre>
        <div className="actions">
          <a className="button" href="https://github.com/wendoj/tadpole">
            View on GitHub
          </a>
          <a className="button" href="#pricing">
            Get the feed
          </a>
        </div>
      </section>

      <section>
        <h2>Demo</h2>
        <div className="placeholder">Terminal and Claude demo: search, prepare, approve</div>
      </section>

      <section>
        <h2>Crawl</h2>
        <p>
          Concurrent crawling of Greenhouse, Lever, Ashby and Workday with per-host rate limits and
          conditional requests. Benchmarks are published once measured.
        </p>
      </section>

      <section>
        <h2>Connect your agent</h2>
        <pre>tadpole init --client claude-code</pre>
        <p className="muted">Also Claude Desktop, Cursor and Codex.</p>
      </section>

      <section>
        <h2>Apply, with you in control</h2>
        <p>
          Every application waits for your approval, there is a daily cap, and the final submit happens in a
          visible browser on your own machine.
        </p>
      </section>

      <section>
        <h2>Free vs feed</h2>
        <div className="grid">
          <div className="box">
            <h3>Free</h3>
            <p>Crawl any supported board yourself, search locally, apply, MCP and local dashboard.</p>
          </div>
          <div className="box">
            <h3>Feed</h3>
            <p>
              A curated employer list crawled around the clock, full history, fast sync and semantic search.
            </p>
          </div>
        </div>
      </section>

      <section id="pricing">
        <h2>Pay once</h2>
        <p className="muted">Free and open source forever. Pay once for the feed. Not on sale yet.</p>
        <table>
          <thead>
            <tr>
              <th>Licenses</th>
              <th>Price</th>
            </tr>
          </thead>
          <tbody>
            {tiers.map((tier) => (
              <tr key={tier.seats}>
                <td>{tier.seats}</td>
                <td>{tier.price}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section id="faq">
        <h2>FAQ</h2>
        <dl>
          {faq.map((item) => (
            <div key={item.q}>
              <dt>{item.q}</dt>
              <dd>{item.a}</dd>
            </div>
          ))}
        </dl>
      </section>
    </>
  );
}
