import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { signedInCookie } from "@/lib/signedInCookie";
import { supabaseConfig } from "@/lib/supabase/config";
import { cookieOptions, rememberCookie, sessionOptions } from "@/lib/supabase/cookies";

/**
 * Renews the session before a page of the account is rendered, because a page
 * cannot write cookies. It does not guard anything: the pages do that.
 */
export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });
  if (!supabaseConfig) return response;

  const remember = request.cookies.get(rememberCookie)?.value === "1";
  const supabase = createServerClient(supabaseConfig.url, supabaseConfig.key, {
    cookieOptions,
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(list, headers) {
        for (const { name, value } of list) request.cookies.set(name, value);
        response = NextResponse.next({ request });
        for (const { name, value, options } of list) {
          response.cookies.set(name, value, sessionOptions(options, remember));
        }
        for (const [name, value] of Object.entries(headers)) response.headers.set(name, value);
      },
    },
  });
  const { data } = await supabase.auth.getClaims();

  // The logo of the public pages reads this cookie. It is written only when it
  // changes: Next.js takes a cookie from here for one that a server action has
  // set, and every action in the panel would then load its page again.
  const signedIn = data !== null;
  if (signedIn !== request.cookies.has(signedInCookie)) {
    if (signedIn) {
      const options = { ...cookieOptions, httpOnly: false, maxAge: 400 * 24 * 60 * 60 };
      response.cookies.set(signedInCookie, "1", sessionOptions(options, remember));
    } else {
      response.cookies.delete(signedInCookie);
    }
  }
  return response;
}

/** The public pages are static and have no use for a session. */
export const config = { matcher: ["/panel/:path*", "/yeni-sifre"] };
