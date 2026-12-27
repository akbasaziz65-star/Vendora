import type { NextRequest } from "next/server";
import { isSameOrigin } from "@/lib/panel/sameOrigin";
import { createClient } from "@/lib/supabase/server";
import { readLink, type ConfirmLink } from "../link";

async function confirm(link: ConfirmLink) {
  const supabase = await createClient();
  if (!supabase) return false;
  const { error } = "hash" in link
    ? await supabase.auth.verifyOtp({ token_hash: link.hash, type: link.type })
    : await supabase.auth.exchangeCodeForSession(link.code);
  return !error;
}

export async function POST(request: NextRequest) {
  const form = isSameOrigin(request) ? await request.formData().catch(() => undefined) : undefined;
  const link = form && readLink((name) => form.get(name));
  const done = link ? await confirm(link) : false;
  // 303 and not `redirect()`: its 307 would send the form on to the next page.
  // Without an origin, so the browser stays on the address the link has opened.
  const location = !link || !done ? "/baglanti-gecersiz" : link.reset ? "/yeni-sifre" : "/panel";
  return new Response(null, { status: 303, headers: { location, "cache-control": "no-store" } });
}
