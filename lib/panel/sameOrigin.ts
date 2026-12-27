/**
 * Whether a page of this site sent the request. Server actions check this on
 * their own, a route has to ask. No script can set either header, and a request
 * without both is refused.
 */
export function isSameOrigin({ headers }: Request) {
  const site = headers.get("sec-fetch-site");
  if (site) return site === "same-origin";
  // Older browsers name only the origin. The host of the proxy comes first.
  const host = headers.get("x-forwarded-host")?.split(",")[0].trim() || headers.get("host");
  try {
    return new URL(headers.get("origin") ?? "").host === host;
  } catch {
    return false;
  }
}
