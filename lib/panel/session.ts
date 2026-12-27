import { redirect } from "next/navigation";
import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import { readProfile, sellerOf } from "./reads";

/**
 * The person behind the request, or the sign in page. Layout and page both call
 * it, because a layout is not rendered again on the way to another page. The
 * service is asked once per request.
 */
export const getSeller = cache(async () => {
  const supabase = await createClient();
  const { data } = (await supabase?.auth.getUser()) ?? {};
  if (!supabase || !data?.user) redirect("/giris");

  const { data: profile } = await readProfile(supabase);
  return { id: data.user.id, ...sellerOf(data.user.email, profile) };
});
