import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { supabaseConfig } from "./config";
import { cookieOptions, rememberCookie, sessionOptions } from "./cookies";

/** A client for this one request. Undefined while nothing is connected. */
export async function createClient() {
  if (!supabaseConfig) return undefined;
  const store = await cookies();

  return createServerClient(supabaseConfig.url, supabaseConfig.key, {
    cookieOptions,
    cookies: {
      getAll: () => store.getAll(),
      setAll(list) {
        const remember = store.get(rememberCookie)?.value === "1";
        try {
          for (const { name, value, options } of list) {
            store.set(name, value, sessionOptions(options, remember));
          }
        } catch {
          // A page cannot write cookies. proxy.ts has renewed them already.
        }
      },
    },
  });
}
