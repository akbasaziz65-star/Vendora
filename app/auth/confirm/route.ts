import type { EmailOtpType } from "@supabase/supabase-js";
import { redirect } from "next/navigation";
import type { NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

const types: readonly string[] = ["email", "signup", "recovery", "magiclink"] satisfies EmailOtpType[];

/**
 * Where the links of the e-mails arrive. `token_hash` works in every browser and
 * needs the templates from docs/AUTH.md; `code` comes from the templates of
 * Supabase and works only in the browser that asked for the e-mail.
 */
export async function GET({ nextUrl: { searchParams } }: NextRequest) {
  const hash = searchParams.get("token_hash");
  const type = searchParams.get("type") ?? "";
  const code = searchParams.get("code");
  // One known page and nothing else, so the link cannot lead to another site.
  const reset = type === "recovery" || searchParams.get("next") === "yeni-sifre";

  const supabase = await createClient();
  let done = false;
  if (supabase && hash && types.includes(type)) {
    const { error } = await supabase.auth.verifyOtp({ token_hash: hash, type: type as EmailOtpType });
    done = !error;
  } else if (supabase && code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    done = !error;
  }
  // Without an origin, so the browser stays on the address the link has opened.
  redirect(!done ? "/baglanti-gecersiz" : reset ? "/yeni-sifre" : "/panel");
}
