export function validateCSRF(request: Request): { valid: boolean; reason?: string } {
  const origin = request.headers.get("origin");
  const referer = request.headers.get("referer");
  const host = request.headers.get("host");

  if (!origin && !referer) {
    return { valid: true };
  }

  const source = origin ?? referer ?? "";
  try {
    const sourceUrl = new URL(source);
    if (sourceUrl.host !== host) {
      return { valid: false, reason: `Origin/Referer ${sourceUrl.host} does not match host ${host}` };
    }
  } catch {
    return { valid: false, reason: "Invalid Origin/Referer URL" };
  }

  return { valid: true };
}
