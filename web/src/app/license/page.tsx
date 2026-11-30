import type { Metadata } from "next";
import { Suspense } from "react";
import { Manage } from "./manage";

export const metadata: Metadata = { title: "Your license" };

export default function LicensePage() {
  return (
    <section>
      <h1>Your license</h1>
      <Suspense fallback={<p className="muted">Loading…</p>}>
        <Manage />
      </Suspense>
    </section>
  );
}
