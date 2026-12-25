// Shared by browser reporting, server logs and outgoing alerts. Never include
// credentials or URL query strings in diagnostics sent to another service.
export function redactDiagnosticText(value: string): string {
  return value
    .replace(/\b(?:Authorization|Cookie|Set-Cookie)\s*[:=][^\r\n]*/gi, "[REDACTED HEADER]")
    .replace(/\b(Bearer|Basic)\s+[A-Za-z0-9._~+/=-]{8,}/gi, "$1 [REDACTED]")
    .replace(/\beyJ[\w-]{8,}\.eyJ[\w-]{8,}\.[\w-]{8,}\b/g, "[REDACTED TOKEN]")
    .replace(/\bsb_secret_[\w-]+/g, "[REDACTED KEY]")
    .replace(/\b([\w-]*(?:token|api[_-]?key|password|secret|service_role_key)[\w-]*)["']?\s*[:=]\s*["']?[^\s"',;&]+/gi, "$1=[REDACTED]")
    .replace(/https?:\/\/[^\s<>"'`]+/gi, (candidate) => {
      try {
        const url = new URL(candidate);
        if (/\/(?:api\/webhooks|services)\//.test(url.pathname)) return "[WEBHOOK URL]";
        if (/(^|\.)google(?:usercontent)?\.com$/.test(url.hostname) && url.pathname.includes("/spreadsheets/")) return "[SHEET URL]";
        return `${url.origin}${url.pathname}`;
      } catch { return "[URL]"; }
    });
}

// The public reporting endpoint is not an authenticated message composer.
// Keep error descriptions readable without active links, mentions or markup.
export function plainDiagnosticText(value: string): string {
  return redactDiagnosticText(value)
    .replace(/(?:https?:\/\/|www\.)[^\s<>"'`]+/gi, "[URL]")
    .replace(/[@`<>\[\]*_~|]/g, " ")
    .replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g, " ")
    .replace(/\s+/g, " ").trim();
}
