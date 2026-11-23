import { describe, expect, it } from "vitest";
import { clientIp, ipHash, isPdf, UploadFields, verifyTurnstile } from "../src/lib/upload.ts";

describe("upload checks", () => {
  it("recognises PDFs by their first bytes, not their name or type", () => {
    expect(isPdf(new TextEncoder().encode("%PDF-1.7\n..."))).toBe(true);
    expect(isPdf(new TextEncoder().encode("<html>"))).toBe(false);
    expect(isPdf(new Uint8Array())).toBe(false);
  });

  it("accepts only known sectors", () => {
    expect(UploadFields.safeParse({ sectors: "tech,quant" }).success).toBe(true);
    expect(UploadFields.safeParse({ sectors: "" }).success).toBe(true);
    expect(UploadFields.safeParse({ sectors: "tech,crypto" }).success).toBe(false);
  });

  it("hashes IPs per day, so values differ across days and never contain the address", () => {
    const a = ipHash("203.0.113.7", "2026-11-22", "k");
    expect(a).toHaveLength(64);
    expect(a).not.toContain("203");
    expect(a).not.toBe(ipHash("203.0.113.7", "2026-11-23", "k"));
  });

  it("prefers Cloudflare's client IP header", () => {
    const h = new Headers({ "cf-connecting-ip": "198.51.100.1", "x-forwarded-for": "10.0.0.1, 10.0.0.2" });
    expect(clientIp(h)).toBe("198.51.100.1");
    expect(clientIp(new Headers({ "x-forwarded-for": "10.0.0.1, 10.0.0.2" }))).toBe("10.0.0.1");
  });
});
describe("verifyTurnstile", () => {
  const reply = (body: object) => (async () => Response.json(body)) as unknown as typeof fetch;
  const prod = { secret: "s", hostnames: "tadpole.work", production: true };
  it("accepts a valid token for the upload action from an allowed host", async () => {
    const ok = reply({ success: true, action: "cv_upload", hostname: "tadpole.work" });
    expect(await verifyTurnstile("t", "1.2.3.4", prod, ok)).toBe(true);
  });
  it("rejects the wrong action, the wrong host, a replayed token and a missing token", async () => {
    const wrongAction = reply({ success: true, action: "login", hostname: "tadpole.work" });
    const wrongHost = reply({ success: true, action: "cv_upload", hostname: "evil.example" });
    const replayed = reply({ success: false, "error-codes": ["timeout-or-duplicate"] });
    expect(await verifyTurnstile("t", "ip", prod, wrongAction)).toBe(false);
    expect(await verifyTurnstile("t", "ip", prod, wrongHost)).toBe(false);
    expect(await verifyTurnstile("t", "ip", prod, replayed)).toBe(false);
    expect(await verifyTurnstile("", "ip", prod, wrongAction)).toBe(false);
  });
  it("fails closed in production without a secret or hostnames, and allows local runs without a secret", async () => {
    const ok = reply({ success: true, action: "cv_upload", hostname: "tadpole.work" });
    expect(await verifyTurnstile("t", "ip", { ...prod, secret: undefined }, ok)).toBe(false);
    expect(await verifyTurnstile("t", "ip", { ...prod, hostnames: "" }, ok)).toBe(false);
    expect(await verifyTurnstile("", "ip", { production: false }, ok)).toBe(true);
  });
});
