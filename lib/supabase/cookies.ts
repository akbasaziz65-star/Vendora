import type { CookieOptions } from "@supabase/ssr";
import { siteUrl } from "./config";

/** "1" when "Beni hatırla" was chosen. It says nothing about the person. */
export const rememberCookie = "vendora-remember";

/** No script in the browser needs the session, so none can read it. */
export const cookieOptions = {
  httpOnly: true,
  sameSite: "lax",
  secure: siteUrl.startsWith("https://"),
  path: "/",
} as const;

/** Without "Beni hatırla" the cookie goes when the browser is closed. */
export function sessionOptions(options: CookieOptions, remember: boolean): CookieOptions {
  // 0 deletes a cookie and has to stay.
  if (remember || options.maxAge === 0) return options;
  return { ...options, maxAge: undefined, expires: undefined };
}
