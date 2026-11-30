import type { Metadata } from "next";
import { Suspense } from "react";
import { Manage } from "./manage";

export const metadata: Metadata = { title: "Your license" };

export default function LicensePage() {
  return (
    <section className="wrap account">
      <aside>
        <h1>Your license</h1>
        <p>
          Each key works on up to 3 machines with <code className="inline-code">tadpole sync --key</code>.
        </p>
      </aside>
      <div className="account-main">
        <Suspense fallback={<p className="notice">Loading…</p>}>
          <Manage />
        </Suspense>
      </div>
    </section>
  );
}
