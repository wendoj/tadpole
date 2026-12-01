import { Fragment } from "react";
import { CommandBlock } from "@/components/copy";
import { LogoTile, StatBlock, StepCard, TrustItem } from "@/components/marketing";
import { Mascot } from "@/components/mascot";
import { Pricing } from "@/components/pricing";
import {
  AgentText,
  ApprovalCard,
  type Field,
  JobCard,
  type Posting,
  ToolCallRow,
  UserBubble,
} from "@/components/product";
import { docs, installCommand } from "@/components/site";
import { Button, ButtonLink, SectionIntro, StatusChip } from "@/components/ui";

const sources = [
  { name: "Greenhouse", logo: "/logos/greenhouse.svg" },
  { name: "Lever", logo: "/logos/lever.png" },
  { name: "Ashby", logo: "/logos/ashby.png" },
  { name: "Workday", logo: "/logos/workday.png" },
];

const postings: Posting[] = [
  {
    logo: "/logos/monzo.png",
    title: "Backend Engineer, Payments",
    company: "Monzo",
    location: "London",
    seniority: "Mid–Senior",
    salary: "£75k–£95k",
    posted: "2d ago",
    source: "Greenhouse",
  },
  {
    logo: "/logos/incident.svg",
    title: "Product Engineer, On-call",
    company: "incident.io",
    location: "London · Hybrid",
    seniority: "Senior",
    salary: "£90k–£120k",
    posted: "4d ago",
    source: "Ashby",
  },
];

const heroFields: Field[] = [
  {
    kind: "filled",
    label: "Why do you want to work at Monzo?",
    source: "From your profile",
    answer:
      "I've spent two years building payment reconciliation tools in Go, and I want to work on money movement at Monzo's scale.",
  },
  { kind: "filled", label: "Notice period", source: "From your profile", answer: "4 weeks" },
  { kind: "legal", label: "I certify that the information in this application is true." },
];

const controlFields: Field[] = [
  { kind: "filled", label: "Years working on distributed systems", source: "From your CV", answer: "5" },
  {
    kind: "filled",
    label: "Are you authorised to work in the UK?",
    source: "From your profile",
    answer: "Yes",
  },
  { kind: "filled", label: "Salary expectations", source: "You set this", answer: "£95,000 base" },
  {
    kind: "filled",
    label: "What's a system you're proud of, and why?",
    source: "Drafted from your CV",
    answer:
      "A bidding service at my last job that cut p99 latency from 180 ms to 40 ms by moving hot paths off a shared Postgres.",
  },
  { kind: "legal", label: "Arbitration agreement" },
  { kind: "legal", label: "Equal opportunities survey (optional)" },
];

const trustRules = [
  {
    icon: "hand",
    title: "Nothing is sent without your yes.",
    text: "Every application waits in your dashboard, showing exactly what will be sent.",
  },
  {
    icon: "signature",
    title: "Legal questions are yours.",
    text: "Arbitration, consent and certification are never filled by the agent.",
  },
  {
    icon: "monitor",
    title: "Sent in a browser you can watch.",
    text: "A visible Chrome window on your machine. If a CAPTCHA appears, tadpole waits for you.",
  },
  {
    icon: "gauge",
    title: "10 a day, no duplicates.",
    text: "A daily cap you can raise to 50. No second application to the same role within 30 days.",
  },
  {
    icon: "circle-help",
    title: "No silent retries.",
    text: "An interrupted submission is marked unknown until you confirm what happened.",
  },
  {
    icon: "lock",
    title: "Your CV stays on your machine.",
    text: "Semantic search sends only the words you search for.",
  },
];

const tools = [
  { name: "search_jobs", text: "Location, country, seniority, type, salary and date filters." },
  { name: "get_job", text: "The full posting, as the employer wrote it." },
  { name: "prepare_application", text: "Fills the form from your profile, then waits for your approval." },
  { name: "list_applications", text: "Where you applied and what happened, with screenshots." },
  { name: "mark_status", text: "Interview, rejected, offer. You keep the record." },
];

const recrawl = Array.from({ length: 59 }, (_, index) => ({ board: index + 1, changed: index === 41 }));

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

function Hero() {
  return (
    <section className="wrap hero">
      <div className="hero-copy">
        <p className="kicker">Free and open source · AGPL-3.0</p>
        <h1>
          The job crawler
          <br />
          <span className="highlight">your agent can drive.</span>
        </h1>
        <p className="subcopy">
          tadpole reads employers&rsquo; own job boards into a database on your machine. Your agent searches
          it, fills the forms, and waits for your yes.
        </p>
        <div className="hero-actions">
          <ButtonLink tone="solid" size="lg" href={docs}>
            Install tadpole — it&rsquo;s free
          </ButtonLink>
          <CommandBlock command={installCommand} />
        </div>
        <div className="sources">
          <span>Straight from</span>
          {sources.map((source) => (
            <span key={source.name}>
              <img src={source.logo} alt="" width={18} height={18} />
              {source.name}
            </span>
          ))}
        </div>
      </div>
      <div className="product">
        <Mascot label="" />
        <div className="product-frame">
          <div className="conversation">
            <div className="reveal-in delay-1">
              <UserBubble>find London backend roles posted this week that fit my CV</UserBubble>
            </div>
            <div className="reveal-in delay-2 stack">
              <ToolCallRow tool="search_jobs" result="London · backend · 7d · 23 results" time="0.4s" />
              <ToolCallRow tool="get_job ×5" result="read 5 postings" time="0.2s" />
            </div>
            <div className="reveal-in delay-3">
              <AgentText>
                23 roles from 14 employers, all straight from their own boards. These two fit your CV best:
              </AgentText>
            </div>
            <div className="reveal-in delay-4 stack-roomy">
              {postings.map((job) => (
                <JobCard key={job.title} job={job} />
              ))}
            </div>
            <div className="reveal-in delay-5">
              <UserBubble>apply to the Monzo one</UserBubble>
            </div>
            <div className="reveal-in delay-6">
              <ToolCallRow
                tool="prepare_application"
                result="6 of 7 fields filled · waiting for you"
                time="1.8s"
              />
            </div>
          </div>
          <div className="approval-pane">
            <div className="slide-up">
              <ApprovalCard
                logo="/logos/monzo.png"
                title="Backend Engineer, Payments"
                company="Monzo"
                location="London"
                ats="Greenhouse"
                fields={heroFields}
                attachment="cv-backend-2026.pdf"
                note="Sends in a visible Chrome window on this machine. 3 of 10 today."
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Manifesto() {
  return (
    <section className="wrap-text manifesto">
      <SectionIntro eyebrow="Why tadpole" title="Job search is noise." />
      <div className="manifesto-text">
        <p>
          The same role reposted ten times. Listings that closed weeks ago. Forms you fill in from scratch,
          again, for every company.
        </p>
        <p>
          <strong>tadpole goes to the employer&rsquo;s own board and does the boring part for you.</strong>{" "}
          Your agent searches, reads and fills. Nothing leaves without your yes.
        </p>
      </div>
    </section>
  );
}

function HowItWorks() {
  return (
    <section className="wrap section" id="how-it-works">
      <SectionIntro eyebrow="How it works" title="Connect, search, approve." />
      <div className="steps">
        <StepCard
          number="01"
          title="Connect"
          text="One command crawls 73 employers and adds tadpole to Claude Code, Claude Desktop, Cursor or Codex."
        >
          <CommandBlock command="tadpole init" />
          <ToolCallRow tool="crawl" result="21,876 jobs, 0 errors" time="done" />
        </StepCard>
        <StepCard
          number="02"
          title="Search"
          text="Ask in plain words. Your agent filters by location, seniority, salary and date, then reads the full posting."
        >
          <UserBubble>senior platform roles in Berlin, over €90k</UserBubble>
          <ToolCallRow tool="search_jobs" result="11 results" time="0.3s" />
        </StepCard>
        <StepCard
          number="03"
          title="Approve"
          text="Your agent fills the form. You read every answer, then press send, and watch it go in a Chrome window."
        >
          <div className="approve-snippet">
            <StatusChip status="waiting">Waiting for you</StatusChip>
            <Button tone="primary" size="sm" tabIndex={-1}>
              Approve and send
            </Button>
          </div>
        </StepCard>
      </div>
    </section>
  );
}

function StraightFromTheSource() {
  return (
    <section className="section-band">
      <div className="wrap split">
        <div>
          <SectionIntro
            eyebrow="Straight from the source"
            title="Never from LinkedIn. Never from Indeed."
            lead="tadpole reads only the public APIs of employers' applicant tracking systems. Every posting comes from the employer, not a repost."
          />
          <p className="detail">
            Each host gets its own rate limit, and recrawls ask first whether anything changed. On the last
            recrawl, <strong>58 of 59 boards answered 304 Not Modified.</strong>
          </p>
        </div>
        <div className="tile-grid">
          {sources.map((source) => (
            <LogoTile key={source.name} name={source.name} logo={source.logo} size="lg" />
          ))}
          <p className="footnote">Not crawled: LinkedIn · Indeed · Glassdoor · any aggregator</p>
        </div>
      </div>
    </section>
  );
}

function InControl() {
  return (
    <section className="wrap section control">
      <div>
        <SectionIntro
          eyebrow="Apply, with you in control"
          title="Your agent fills the form. You press send."
        />
        <div className="trust-list">
          {trustRules.map((rule) => (
            <TrustItem key={rule.title} {...rule} />
          ))}
        </div>
      </div>
      <div className="control-card">
        <ApprovalCard
          logo="/logos/spotify.svg"
          title="Senior Backend Engineer, Ads Platform"
          company="Spotify"
          location="London"
          ats="Lever"
          fields={controlFields}
          attachment="cv-backend-2026.pdf"
          note="Sends in a visible Chrome window on this machine. 4 of 10 today."
        />
      </div>
    </section>
  );
}

function Performance() {
  return (
    <section className="section-band">
      <div className="wrap">
        <SectionIntro eyebrow="Performance" title="Polite by design. Fast anyway." />
        <figure className="chart">
          <div className="chart-head">
            <h3>Recrawl of 59 boards in 23 s</h3>
            <div className="legend">
              <span>
                <i />
                304 Not Modified · nothing downloaded
              </span>
              <span>
                <i data-hit="true" />
                200 · board changed, re-read
              </span>
            </div>
          </div>
          <div className="bars" role="img" aria-label="58 of 59 boards unchanged, 1 board changed">
            {recrawl.map((bar) => (
              <span key={bar.board} data-hit={bar.changed} />
            ))}
            <span className="bar-label">1 board changed</span>
          </div>
          <div className="bars-axis">
            <span>board 1</span>
            <span>board 59</span>
          </div>
        </figure>
        <div className="stats">
          <StatBlock number="21,876" label="jobs from 73 employers on the first crawl, no errors" />
          <StatBlock number="5,573/s" label="jobs parsed per second, offline benchmark" />
          <StatBlock number="<16 MB" label="of memory while it does it" />
        </div>
      </div>
    </section>
  );
}

function Agents() {
  return (
    <section className="wrap section agents">
      <div>
        <SectionIntro eyebrow="Works with your agent" title="Any agent that speaks MCP." />
        <p className="detail">
          <code className="inline-code">tadpole init</code> finds your agent and adds the server for you. Or
          add it by hand:
        </p>
        <div className="narrow">
          <CommandBlock command="tadpole mcp" />
        </div>
        <div className="tile-grid">
          <LogoTile name="Claude Code" logo="/logos/claude.svg" />
          <LogoTile name="Claude Desktop" logo="/logos/claude.svg" />
          <LogoTile name="Cursor" mark="cursor" />
          <LogoTile name="Codex" mark="openai" />
        </div>
      </div>
      <div className="tools">
        <div className="tools-head">MCP tools</div>
        <dl>
          {tools.map((tool) => (
            <Fragment key={tool.name}>
              <dt>{tool.name}</dt>
              <dd>{tool.text}</dd>
            </Fragment>
          ))}
        </dl>
      </div>
    </section>
  );
}

function PricingSection() {
  return (
    <section className="pricing" id="pricing">
      <div className="wrap section">
        <SectionIntro
          align="center"
          eyebrow="Pricing"
          title="Free to run. Pay once for the feed."
          lead="Everything that runs on your machine is open source. The feed is a lifetime license, and the price goes up as seats go."
        />
        <Pricing />
      </div>
    </section>
  );
}

function Faq() {
  return (
    <section className="wrap section" id="faq">
      <SectionIntro eyebrow="FAQ" title="Questions people ask first." />
      <dl className="faq">
        {faq.map((item) => (
          <div key={item.q}>
            <dt>{item.q}</dt>
            <dd>{item.a}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

function FinalCallToAction() {
  return (
    <section className="section-band">
      <div className="wrap final-cta">
        <Mascot state="searching" size="md" label="" />
        <h2>Start crawling.</h2>
        <p>One command, then ask your agent.</p>
        <CommandBlock command={installCommand} />
      </div>
    </section>
  );
}

export default function Home() {
  return (
    <>
      <Hero />
      <Manifesto />
      <HowItWorks />
      <StraightFromTheSource />
      <InControl />
      <Performance />
      <Agents />
      <PricingSection />
      <Faq />
      <FinalCallToAction />
    </>
  );
}
