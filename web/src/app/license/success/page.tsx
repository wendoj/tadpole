import type { Metadata } from "next";
import { Suspense } from "react";
import { Reveal } from "./reveal";

export const metadata: Metadata = { title: "Thank you" };

export default function Success() {
  return (
    <section>
      <h1>Thank you</h1>
      <Suspense fallback={<p className="muted">Loading…</p>}>
        <Reveal />
      </Suspense>
    </section>
  );
}
