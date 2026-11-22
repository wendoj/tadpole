import { Bricolage_Grotesque, Fraunces, Gabarito, Instrument_Serif, Unbounded } from "next/font/google";
import Image from "next/image";
import { Lockup } from "@/components/brand/mark";
import { buttonClasses, cx, Heading, Icon, Meta, Text, TypeChip } from "@/components/ui";

export const metadata = { title: "Display font options" };

const instrument = Instrument_Serif({ subsets: ["latin"], weight: "400" });
const bricolage = Bricolage_Grotesque({ subsets: ["latin"], weight: ["700", "800"] });
const fraunces = Fraunces({ subsets: ["latin"], axes: ["SOFT", "opsz"] });
const gabarito = Gabarito({ subsets: ["latin"], weight: ["800"] });
const unbounded = Unbounded({ subsets: ["latin"], weight: ["600"] });

// Each option sets only the display face; Geist stays for text in every one.
const OPTIONS = [
  {
    id: "A",
    name: "Instrument Serif 400",
    font: instrument.className,
    display: "font-normal tracking-tight leading-none",
    note: "Current. Condensed editorial serif. Calm, but reads as fintech or SaaS more than student.",
  },
  {
    id: "B",
    name: "Bricolage Grotesque 800",
    font: bricolage.className,
    display: "font-extrabold tracking-tighter leading-none",
    note: "Characterful grotesque with ink traps. Young and confident without being childish. Common on Gen Z brands.",
  },
  {
    id: "C",
    name: "Fraunces 600, soft",
    font: fraunces.className,
    display: "font-semibold tracking-tight leading-none [font-variation-settings:'SOFT'_100]",
    note: "Warm, rounded serif. The friendly older sibling. Keeps an editorial feel but softer than A.",
  },
  {
    id: "D",
    name: "Gabarito 800",
    font: gabarito.className,
    display: "font-extrabold tracking-tighter leading-none",
    note: "The original. Chunky and rounded, and the wordmark is drawn from it, so the logo and headlines match.",
  },
  {
    id: "E",
    name: "Unbounded 600",
    font: unbounded.className,
    display: "font-semibold tracking-tight leading-tight",
    note: "Wide and loud, closest to HigherIn's energy. Needs smaller sizes; long headlines get heavy.",
  },
];

function Option({ o }: { o: (typeof OPTIONS)[number] }) {
  return (
    <section className="grid gap-4 border-t border-line pt-8 lg:grid-cols-4">
      <div>
        <Heading as="h2" size="heading">
          {o.id}. {o.name}
        </Heading>
        <Text tone="subtle" className="mt-2">
          {o.note}
        </Text>
      </div>
      <div className="flex flex-col gap-4 lg:col-span-3">
        <div className="on-brand relative isolate overflow-hidden rounded-card bg-surface-brand p-6 text-fg-on-brand sm:p-10">
          <Image
            src="/art/pond-dither.png"
            alt=""
            fill
            unoptimized
            className="art-pixel -z-10 object-cover object-bottom"
          />
          <div className="absolute inset-0 -z-10 bg-linear-to-b from-surface-brand via-surface-brand/75 to-surface-brand/10" />
          <Lockup className="text-heading" />
          <p className={cx(o.font, o.display, "mt-10 max-w-3xl text-6xl text-balance sm:text-7xl")}>
            Roles that fit your CV, the day they open.
          </p>
          <Text size="lead" tone="on-brand" className="mt-5 max-w-lg">
            Internships, placements, spring weeks and graduate schemes, ranked against your CV.
          </Text>
          <span className={buttonClasses({ variant: "light", size: "lg", icon: true, className: "mt-8" })}>
            <Icon name="upload" />
            Find my matches
          </span>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-card border border-line bg-surface-raised p-6">
            <p className={cx(o.font, o.display, "text-4xl")}>Open right now.</p>
            <Text tone="subtle" className="mt-3">
              The newest roles from employers' own job boards.
            </Text>
          </div>
          <div className="rounded-card border border-line bg-surface-raised p-6">
            <TypeChip kind="internship" />
            <p className={cx(o.font, o.display, "mt-3 text-2xl")}>Software Engineering Intern</p>
            <Meta tone="subtle" className="mt-1">
              Jump Trading · London
            </Meta>
            <p className={cx(o.font, o.display, "mt-6 text-3xl")}>Your matches</p>
          </div>
        </div>
      </div>
    </section>
  );
}

export default function FontOptions() {
  return (
    <main className="mx-auto flex max-w-page flex-col gap-10 bg-surface-page px-6 py-16 md:px-10">
      <div>
        <Heading as="h1" size="headline">
          Display font options
        </Heading>
        <Text size="lead" tone="subtle" measure className="mt-4">
          The same hero, section heading, card title and page title in each candidate. Body text stays Geist.
          Pick a letter and it becomes the display token everywhere.
        </Text>
      </div>
      {OPTIONS.map((o) => (
        <Option key={o.id} o={o} />
      ))}
    </main>
  );
}
