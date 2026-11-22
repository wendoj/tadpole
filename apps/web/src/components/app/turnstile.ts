"use client";

type TurnstileApi = {
  render: (el: HTMLElement, opts: Record<string, unknown>) => string;
  execute: (id: string) => void;
  reset: (id: string) => void;
};
declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

let loading: Promise<TurnstileApi> | undefined;

function load(): Promise<TurnstileApi> {
  loading ??= new Promise((resolve, reject) => {
    if (window.turnstile) return resolve(window.turnstile);
    const s = document.createElement("script");
    s.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
    s.async = true;
    s.onload = () => (window.turnstile ? resolve(window.turnstile) : reject(new Error("turnstile missing")));
    s.onerror = () => reject(new Error("turnstile failed to load"));
    document.head.appendChild(s);
  });
  return loading;
}

/**
 * Invisible unless Cloudflare needs the visitor to interact (M2 spec §2.1). Resolves with
 * a token, or an empty string when no site key is configured in development.
 */
export async function turnstileToken(siteKey: string | undefined, container: HTMLElement): Promise<string> {
  if (!siteKey) return "";
  const ts = await load();
  return new Promise((resolve, reject) => {
    container.replaceChildren();
    const id = ts.render(container, {
      sitekey: siteKey,
      appearance: "interaction-only",
      execution: "execute",
      callback: (token: string) => resolve(token),
      "error-callback": () => reject(new Error("turnstile_failed")),
      "timeout-callback": () => reject(new Error("turnstile_failed")),
    });
    ts.execute(id);
  });
}
