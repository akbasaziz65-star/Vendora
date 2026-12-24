import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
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
  await supabase.auth.getClaims();
  return response;
}

/** The public pages are static and have no use for a session. */
export const config = { matcher: ["/panel/:path*", "/yeni-sifre"] };
