import { Logo } from "./mascot";
import { ButtonLink, Icon } from "./ui";

export const repo = "https://github.com/wendoj/tadpole";
export const docs = `${repo}#readme`;
export const installCommand = "go install github.com/wendoj/tadpole/cmd/tadpole@latest";

export function SiteNav() {
  return (
    <header className="wrap">
      <nav className="site-nav" aria-label="Main">
        <Logo />
        <div className="links">
          <a href="/#how-it-works">Features</a>
          <a href="/#pricing">Pricing</a>
          <a href={docs}>Docs</a>
        </div>
        <div className="end">
          <a className="github" href={repo}>
            <Icon name="github" />
            GitHub
          </a>
          <ButtonLink tone="solid" size="sm" href="/#pricing">
            Get the feed
          </ButtonLink>
        </div>
      </nav>
    </header>
  );
}

export function SiteFooter() {
  return (
    <div className="wrap">
      <footer className="site-footer">
        <div className="brand">
          <Logo size="sm" />
          <p>The open-source job crawler your agent can drive.</p>
        </div>
        <div className="columns">
          <div>
            <h2>Product</h2>
            <a href="/#how-it-works">Features</a>
            <a href="/#pricing">Pricing</a>
            <a href={docs}>Docs</a>
            <a href={`${repo}#run-your-own-feed`}>Self-host the feed</a>
            <a href="/license">Your license</a>
          </div>
          <div>
            <h2>Project</h2>
            <a href={repo}>GitHub</a>
            <a href={`${repo}/blob/main/LICENSE`}>License (AGPL-3.0)</a>
            <a href={`${repo}/releases`}>Changelog</a>
          </div>
          <div>
            <h2>Legal</h2>
            <a href="/privacy">Privacy</a>
            <a href="/terms">Terms</a>
            <a href="/bot">The crawler</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
