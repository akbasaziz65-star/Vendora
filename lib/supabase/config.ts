/* Read on the server only. Without the two values nothing is connected and the
   forms say so, see lib/auth.ts. Names and meaning: .env.example. */

const url = process.env.SUPABASE_URL;
const key = process.env.SUPABASE_PUBLISHABLE_KEY;

export const supabaseConfig = url && key ? { url, key } : undefined;

/** Origin for the links in e-mails. Never taken from a request header. */
export const siteUrl = (process.env.SITE_URL || "http://localhost:3000").replace(/\/+$/, "");
