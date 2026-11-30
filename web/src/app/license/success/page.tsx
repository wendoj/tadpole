import type { Metadata } from "next";
import { Suspense } from "react";
import { Reveal } from "./reveal";

export const metadata: Metadata = { title: "Thank you" };

export default function Success() {
  return (
    <section className="narrow-page">
      <Suspense fallback={<p className="notice">Loading…</p>}>
        <Reveal />
      </Suspense>
    </section>
  );
}
