import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./wireframe.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://tadpole.work"),
  title: { default: "tadpole: an open-source job crawler for your AI agent", template: "%s · tadpole" },
  description:
    "Crawl employers' own job boards on your machine, search them from Claude over MCP, and apply with your approval.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-GB">
      <body>
        <header className="bar">
          <a href="/" className="name">
            tadpole
          </a>
          <nav>
            <a href="#pricing">Pricing</a>
            <a href="#faq">FAQ</a>
            <a href="https://github.com/wendoj/tadpole">GitHub</a>
          </nav>
        </header>
        <main>{children}</main>
        <footer className="bar">
          <a href="https://github.com/wendoj/tadpole">GitHub</a>
          <a href="/bot">Crawler</a>
          <a href="/license">License</a>
          <a href="/terms">Terms</a>
          <a href="/privacy">Privacy</a>
          <span>AGPL-3.0</span>
        </footer>
      </body>
    </html>
  );
}
