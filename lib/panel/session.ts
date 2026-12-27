import { redirect } from "next/navigation";
import { cache } from "react";
import { createClient } from "@/lib/supabase/server";

/**
 * The person behind the request, or the sign in page. Layout and page both call
 * it, because a layout is not rendered again on the way to another page. The
 * service is asked once per request.
 */
export const getSeller = cache(async () => {
  const supabase = await createClient();
  const { data } = (await supabase?.auth.getUser()) ?? {};
  if (!supabase || !data?.user) redirect("/giris");

  // Row level security leaves only the row of this person.
  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, store_name")
    .maybeSingle();

  return {
    id: data.user.id,
    fullName: (profile?.full_name as string | undefined) || data.user.email || "Hesabın",
    /** Empty when the person gave no name. */
    firstName: ((profile?.full_name as string | undefined) ?? "").split(" ")[0],
    /** As written in the settings, empty when missing. */
    name: (profile?.full_name as string | undefined) ?? "",
    email: data.user.email ?? "",
    storeName: (profile?.store_name as string | undefined) ?? "",
  };
});
