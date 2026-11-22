import { describe, expect, it } from "vitest";
import { clientIp, ipHash, isPdf, UploadFields } from "../src/lib/upload.ts";

describe("upload checks", () => {
  it("recognises PDFs by their first bytes, not their name or type", () => {
    expect(isPdf(new TextEncoder().encode("%PDF-1.7\n..."))).toBe(true);
    expect(isPdf(new TextEncoder().encode("<html>"))).toBe(false);
    expect(isPdf(new Uint8Array())).toBe(false);
  });

  it("requires the 18+ confirmation and only known sectors", () => {
    expect(UploadFields.safeParse({ ageConfirmed: "yes", sectors: "tech,quant" }).success).toBe(true);
    expect(UploadFields.safeParse({ ageConfirmed: "no", sectors: "" }).success).toBe(false);
    expect(UploadFields.safeParse({ sectors: "" }).success).toBe(false);
    expect(UploadFields.safeParse({ ageConfirmed: "yes", sectors: "tech,crypto" }).success).toBe(false);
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
