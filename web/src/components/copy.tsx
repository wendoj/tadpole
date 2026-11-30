"use client";

import { useState } from "react";
import { Icon } from "./ui";

function useCopy(text: string) {
  const [copied, setCopied] = useState(false);
  async function copy() {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  }
  return { copied, copy };
}

export function CommandBlock({ command, prompt = true }: { command: string; prompt?: boolean }) {
  const { copied, copy } = useCopy(command);
  return (
    <div className="command">
      {prompt && <span className="prompt">$</span>}
      <code>{command}</code>
      <button
        type="button"
        className="copy"
        data-copied={copied}
        aria-label={copied ? "Copied" : "Copy command"}
        onClick={copy}
      >
        <Icon name={copied ? "check" : "copy"} />
      </button>
    </div>
  );
}

export function KeyField({ licenseKey }: { licenseKey: string }) {
  const { copied, copy } = useCopy(licenseKey);
  return (
    <div className="key-field">
      <Icon name="key-round" />
      <code>{licenseKey}</code>
      <button type="button" onClick={copy}>
        {copied ? "Copied" : "Copy"}
      </button>
    </div>
  );
}
