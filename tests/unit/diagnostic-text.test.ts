import { describe, expect, it } from "vitest";
import { plainDiagnosticText, redactDiagnosticText } from "@/lib/diagnostic-text";
import { normalizeCertificateCode } from "@/lib/certificate-code";

describe("diagnostic redaction before reporting", () => {
  it("removes complete authentication/cookie headers and URL credentials", () => {
    const text = redactDiagnosticText('Authorization: Basic dGVzdDpzZWNyZXQ=\nCookie: a=private-cookie; session=private-session\nhttps://user:private-password@example.com/error?code=private-query#private-fragment');
    expect(text).not.toMatch(/dGVzdDpzZWNyZXQ|private-/);
    expect(text).toContain("https://example.com/error");
  });
  it("removes publish URLs and path-based webhook tokens", () => {
    const text = redactDiagnosticText('https://docs.google.com/spreadsheets/d/e/PRIVATE_SOURCE/pub?output=csv https://discord.com/api/webhooks/123/PRIVATE_WEBHOOK');
    expect(text).not.toMatch(/PRIVATE_|docs\.google|discord\.com/);
  });
  it("retains readable error text while removing active formatting", () => {
    expect(plainDiagnosticText('Cannot read `title` @everyone https://evil.example/')).toBe("Cannot read title everyone URL");
  });
});

describe("certificate lookup input", () => {
  it("keeps existing short codes and normalizes case", () => expect(normalizeCertificateCode(" ctit-01 ")).toBe("CTIT-01"));
  it("never truncates an oversized code to a valid prefix", () => expect(normalizeCertificateCode("X".repeat(65))).toBe(""));
  it("rejects repeated parameters and control characters", () => {
    expect(normalizeCertificateCode(["A", "B"])).toBe("");
    expect(normalizeCertificateCode("A\u0000B")).toBe("");
  });
});
