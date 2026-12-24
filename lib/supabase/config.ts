/* Read on the server only. Without the two values nothing is connected and the
   forms say so, see lib/auth.ts. Names and meaning: .env.example. */

const url = process.env.SUPABASE_URL;
const key = process.env.SUPABASE_PUBLISHABLE_KEY;

export const supabaseConfig = url && key ? { url, key } : undefined;

function findSiteUrl() {
  const given = process.env.SITE_URL ?? "";
  if (process.env.NODE_ENV !== "production") return given || "http://localhost:3000";
  // Vercel names the domain of the live site, without a protocol. It stands in
  // when SITE_URL is missing or still the value from .env.example.
  const domain = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  const local = /\/\/(localhost|127\.0\.0\.1)\b/.test(given);
  return domain && (!given || local) ? `https://${domain}` : given;
}

/**
 * Origin for the links in e-mails. Never taken from a request header. Production
 * does not fall back to localhost, which opens only on the computer that runs
 * the site: without an address this is empty and no e-mail is sent.
 */
export const siteUrl = findSiteUrl().replace(/\/+$/, "");
