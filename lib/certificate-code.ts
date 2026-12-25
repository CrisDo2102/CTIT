// Keep existing certificate codes valid; reject oversized/ambiguous input
// instead of silently truncating it to a different, possibly valid code.
export function normalizeCertificateCode(input: string | string[] | undefined): string {
  if (typeof input !== "string") return "";
  const code = input.trim().toUpperCase();
  return code.length <= 64 && !/[\u0000-\u001f\u007f]/.test(code) ? code : "";
}
