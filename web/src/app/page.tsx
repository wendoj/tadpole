import { Fragment } from "react";
import { CommandBlock } from "@/components/copy";
import { DitherGlow, LogoTile, StatBlock, StepCard, TabItem, TrustItem } from "@/components/marketing";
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
import { docs, installCommand, repo } from "@/components/site";
import { Button, ButtonLink, Icon, SectionIntro, StatusChip } from "@/components/ui";

const sources = [
  { name: "Greenhouse", logo: "/logos/greenhouse.svg" },
  { name: "Lever", logo: "/logos/lever.png" },
  { name: "Ashby", logo: "/logos/ashby.png" },
  { name: "Workday", logo: "/logos/workday.png" },
];

const agents: { name: string; logo?: string; mark?: string }[] = [
  { name: "Claude Code", logo: "/logos/claude.svg" },
  { name: "Claude Desktop", logo: "/logos/claude.svg" },
  { name: "Cursor", mark: "cursor" },
  { name: "Codex", mark: "openai" },
];

const monzo: Posting = {
  logo: "/logos/monzo.png",
  title: "Backend Engineer, Payments",
  company: "Monzo",
  location: "London",
  seniority: "Mid–Senior",
  salary: "£75k–£95k",
  posted: "2d ago",
  source: "Greenhouse",
};

const incident: Posting = {
  logo: "/logos/incident.svg",
  title: "Product Engineer, On-call",
  company: "incident.io",
  location: "London · Hybrid",
  seniority: "Senior",
  salary: "£90k–£120k",
  posted: "4d ago",
  source: "Ashby",
};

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
    text: "Applications wait in your dashboard with each answer shown.",
  },
  {
    icon: "signature",
    title: "Legal questions are yours.",
    text: "The agent never fills arbitration, consent or certification.",
  },
  {
    icon: "monitor",
    title: "Sent in a browser you can watch.",
    text: "A visible Chrome window on your machine. If a CAPTCHA appears, tadpole waits for you.",
  },
  {
    icon: "gauge",
    title: "10 a day, no duplicates.",
    text: "Raise the cap to 50. One application per role every 30 days.",
  },
  {
    icon: "circle-help",
    title: "No silent retries.",
    text: "An interrupted submission stays unknown until you confirm what happened.",
  },
  {
    icon: "lock",
    title: "Your CV stays on your machine.",
    text: "Semantic search sends only your search text.",
  },
];

const tools = [
  { name: "search_jobs", text: "Location, country, seniority, type, salary and date filters." },
  { name: "get_job", text: "The posting as the employer wrote it." },
  { name: "prepare_application", text: "Fills the form from your profile and waits for your approval." },
  { name: "list_applications", text: "Where you applied and what happened, with screenshots." },
  { name: "mark_status", text: "Set interview, rejected or offer." },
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
    <section className="hero">
      <div className="hero-glow wide-only">
        <DitherGlow anchor="edges" />
      </div>
      <div className="hero-glow narrow-only">
        <DitherGlow anchor="phone" />
      </div>
      <div className="wrap hero-copy">
        <div className="hero-badge">
          <span className="wide-only">
            <Mascot label="" />
          </span>
          <p className="kicker">Free and open source · AGPL-3.0</p>
        </div>
        <h1>
          The job crawler
          <br />
          <span className="highlight">
            <span>your agent</span> <span>can drive.</span>
          </span>
        </h1>
        <p className="subcopy">
          tadpole crawls employers&rsquo; job boards into a database on your machine. Your agent searches it,
          fills the forms, and waits for your yes.
        </p>
        <div className="hero-actions wide-only">
          <CommandBlock command={installCommand} />
          <ButtonLink tone="secondary" size="lg" href={`${repo}#connect-your-agent`}>
            Connect your agent
          </ButtonLink>
        </div>
        <div className="hero-actions-stack narrow-only">
          <ButtonLink tone="solid" size="lg" href={docs}>
            Install tadpole
          </ButtonLink>
          <CommandBlock command={installCommand} />
        </div>
        <div className="works-with wide-only">
          <span>Works with</span>
          {agents.map((agent) => (
            <span key={agent.name} className="agent">
              {agent.logo && <img src={agent.logo} alt="" width={16} height={16} />}
              {agent.mark && <Icon name={agent.mark} />}
              {agent.name}
            </span>
          ))}
        </div>
        <div className="sources narrow-only">
          <span>Straight from</span>
          {sources.map((source) => (
            <span key={source.name}>
              <img src={source.logo} alt="" width={16} height={16} />
              {source.name}
            </span>
          ))}
        </div>
      </div>
      <div className="wrap product">
        <span className="narrow-only product-mascot">
          <Mascot label="" />
        </span>
        <div className="product-shell">
          <div className="tabs wide-only" aria-hidden="true">
            <TabItem icon="search" label="Search" active />
            <TabItem icon="check-check" label="Approve" />
            <TabItem icon="list-checks" label="Track" />
            <TabItem icon="refresh-cw" label="Crawl" />
          </div>
          <div className="product-frame">
            <div className="window-bar">
              <span className="window-dots wide-only">
                <i />
                <i />
                <i />
              </span>
              <span className="window-title">
                <img src="/logos/claude.svg" alt="" width={14} height={14} />
                Claude · London backend roles
              </span>
              <span className="window-status wide-only">tadpole mcp · connected</span>
            </div>
            <div className="product-body">
              <div className="conversation">
                <div className="reveal-in delay-1">
                  <UserBubble>find London backend roles posted this week that fit my CV</UserBubble>
                </div>
                <div className="reveal-in delay-2 stack">
                  <ToolCallRow tool="search_jobs" result="London · backend · 7d · 23 results" time="0.4s" />
                  <div className="wide-only">
                    <ToolCallRow tool="get_job ×5" result="read 5 postings" time="0.2s" />
                  </div>
                </div>
                <div className="reveal-in delay-3 wide-only">
                  <AgentText>23 roles from 14 employers. These two fit your CV best:</AgentText>
                </div>
                <div className="reveal-in delay-4 stack-roomy">
                  <JobCard job={monzo} />
                  <div className="wide-only">
                    <JobCard job={incident} />
                  </div>
                </div>
                <div className="reveal-in delay-5">
                  <UserBubble>apply to the Monzo one</UserBubble>
                </div>
                <div className="reveal-in delay-6">
                  <ToolCallRow tool="prepare_application" result="6 of 7 fields filled" time="1.8s" />
                </div>
              </div>
              <div className="approval-pane">
                <p className="pane-label wide-only">tadpole dashboard · 1 waiting</p>
                <div className="slide-up">
                  <ApprovalCard
                    logo="/logos/monzo.png"
                    title="Backend Engineer, Payments"
                    company="Monzo"
                    location="London"
                    ats="Greenhouse"
                    fields={heroFields}
                    attachment="cv-backend-2026.pdf"
                    note="Sends in a visible Chrome window. 3 of 10 today."
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Manifesto() {
  return (
    <section className="manifesto">
      <div className="manifesto-text">
        <p>
          Job search is noise.{" "}
          <span>
            Aggregators repost the same role ten times and leave listings up for weeks after they close.
          </span>
        </p>
        <p>
          tadpole reads the employer&rsquo;s board directly,{" "}
          <span>and your agent fills the forms. Nothing is sent until you approve it.</span>
        </p>
      </div>
    </section>
  );
}

function HowItWorks() {
  return (
    <section className="wrap section" id="how-it-works">
      <SectionIntro align="center" eyebrow="How it works" title="Connect, search, approve." />
      <div className="steps">
        <StepCard
          number="01"
          title="Connect"
          text="One command crawls 73 employers and adds tadpole to Claude Code, Claude Desktop, Cursor or Codex."
        >
          <CommandBlock command="tadpole init" />
          <ToolCallRow tool="crawl" result="21,876 jobs" time="73 boards" />
        </StepCard>
        <StepCard
          number="02"
          title="Search"
          text="Your agent filters by location, seniority, salary and date, then reads the posting."
        >
          <UserBubble>senior platform roles in Berlin, over €90k</UserBubble>
          <ToolCallRow tool="search_jobs" result="11 results" time="0.3s" />
        </StepCard>
        <StepCard
          number="03"
          title="Approve"
          text="Read each answer, then press send. It goes out in a Chrome window you can watch."
        >
          <div className="approve-snippet">
            <StatusChip status="waiting">Waiting</StatusChip>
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
      <div className="wrap source">
        <p className="eyebrow">Straight from the source</p>
        <h2>
          Postings from{" "}
          <span className="inline-logos">
            {sources.map((source) => (
              <span key={source.name} className="inline-logo">
                <img src={source.logo} alt={source.name} width={24} height={24} />
              </span>
            ))}
          </span>{" "}
          employers&rsquo; own boards.
          <span className="tail"> Never LinkedIn or Indeed.</span>
        </h2>
        <div className="source-stats">
          <div>
            <StatBlock number="58 of 59" label="boards answered 304 Not Modified on the last recrawl" />
          </div>
          <div>
            <StatBlock number="23 s" label="to recrawl 59 boards, each host on its own rate limit" />
          </div>
          <div>
            <StatBlock number="0" label="aggregators crawled. Greenhouse, Lever, Ashby and Workday only." />
          </div>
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
          title="Your agent fills the form."
          tail="You press send."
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
          note="Sends in a visible Chrome window. 4 of 10 today."
        />
      </div>
    </section>
  );
}

function Performance() {
  return (
    <section className="section-band">
      <div className="wrap">
        <SectionIntro eyebrow="Performance" title="Polite by design." tail="Fast anyway." />
        <figure className="chart">
          <div className="chart-head">
            <h3>Recrawl of 59 boards in 23 s</h3>
            <div className="legend">
              <span>
                <i />
                304 Not Modified
              </span>
              <span>
                <i data-hit="true" />
                200, re-read
              </span>
            </div>
          </div>
          <div className="bars" role="img" aria-label="58 of 59 boards unchanged, 1 board changed">
            {recrawl.map((bar) => (
              <span key={bar.board} data-hit={bar.changed} />
            ))}
            <span className="bar-label">1 board changed</span>
          </div>
          <p className="bars-caption narrow-only">58 answered 304 Not Modified. 1 changed and was re-read.</p>
          <div className="bars-axis wide-only">
            <span>board 1</span>
            <span>board 59</span>
          </div>
        </figure>
        <div className="stats">
          <StatBlock number="21,876" label="jobs from 73 employers on the first crawl, no errors" />
          <StatBlock number="5,573/s" label="jobs parsed per second, offline benchmark" />
          <StatBlock number="<16 MB" label="peak memory" />
        </div>
      </div>
    </section>
  );
}

function Agents() {
  return (
    <section className="wrap section agents" id="agents">
      <div>
        <SectionIntro
          eyebrow="Works with your agent"
          title="Any agent that speaks MCP."
          lead={
            <>
              <code className="inline-code">tadpole init</code> finds your agent and adds the server. Or add
              it by hand:
            </>
          }
        />
        <div className="narrow">
          <CommandBlock command="tadpole mcp" />
        </div>
        <div className="tile-grid narrow-only">
          {agents.map((agent) => (
            <LogoTile key={agent.name} name={agent.name} logo={agent.logo} mark={agent.mark} />
          ))}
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
          title="Free to run."
          tail="Pay once for the feed."
          lead="Everything that runs on your machine is open source. The feed is a one-off payment, and the price rises as seats sell."
        />
        <Pricing />
      </div>
    </section>
  );
}

function Faq() {
  return (
    <section className="wrap section faq-section" id="faq">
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
    <section className="final-band">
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
