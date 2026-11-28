import { describe, expect, it } from "vitest";
import {
  emailSearchSchema,
  phoneSearchSchema,
  websiteSearchSchema,
} from "../lib/validation/search";

describe("search input validation", () => {
  it("accepts a plausible international phone format", () => {
    expect(phoneSearchSchema.safeParse({ query: "+225 07 00 00 00 00" }).success).toBe(true);
  });

  it("rejects letters in a phone query", () => {
    expect(phoneSearchSchema.safeParse({ query: "call-me-maybe" }).success).toBe(false);
  });

  it("accepts a valid email address", () => {
    expect(emailSearchSchema.safeParse({ query: "security@example.com" }).success).toBe(true);
  });

  it("rejects a malformed email address", () => {
    expect(emailSearchSchema.safeParse({ query: "not-an-email" }).success).toBe(false);
  });

  it("accepts an HTTP or HTTPS URL", () => {
    expect(websiteSearchSchema.safeParse({ query: "https://example.com" }).success).toBe(true);
  });

  it("rejects non-web protocols", () => {
    expect(websiteSearchSchema.safeParse({ query: "file:///etc/passwd" }).success).toBe(false);
  });
});

import { normalizeDomain } from "../lib/validation/domain";

describe("domain normalization", () => {
  it("normalizes a domain and removes URL paths", () => {
    expect(normalizeDomain("https://Example.com/security")).toBe("example.com");
  });

  it("accepts a bare domain", () => {
    expect(normalizeDomain("example.com")).toBe("example.com");
  });

  it("rejects localhost and internal domains", () => {
    expect(() => normalizeDomain("http://localhost")).toThrow();
    expect(() => normalizeDomain("service.internal")).toThrow();
  });

  it("rejects IP addresses and custom ports", () => {
    expect(() => normalizeDomain("https://127.0.0.1")).toThrow();
    expect(() => normalizeDomain("https://example.com:8443")).toThrow();
  });

  it("rejects non-HTTP protocols", () => {
    expect(() => normalizeDomain("file:///etc/passwd")).toThrow();
  });
});
