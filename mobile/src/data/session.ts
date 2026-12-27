import { createClient, type User } from "@supabase/supabase-js";
import type { Database } from "@/lib/panel/reads";

/* The connection to Supabase and where the session is kept. */

const url: string | undefined = import.meta.env.VITE_SUPABASE_URL;
const key: string | undefined = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
/** Origin of the live web site, for the links in e-mails and the two endpoints. */
export const siteUrl = String(import.meta.env.VITE_SITE_URL ?? "").replace(/\/+$/, "");

const storageKey = "vendora-session";
/** With "Beni hatırla" the session outlives the app, without it goes when the app is closed. */
let place: Storage = localStorage.getItem(storageKey) ? localStorage : sessionStorage;
export const remember = (wanted: boolean) => { place = wanted ? localStorage : sessionStorage; };

const storage = {
  getItem: (name: string) => sessionStorage.getItem(name) ?? localStorage.getItem(name),
  setItem(name: string, value: string) {
    (place === localStorage ? sessionStorage : localStorage).removeItem(name);
    place.setItem(name, value);
  },
  removeItem(name: string) {
    sessionStorage.removeItem(name);
    localStorage.removeItem(name);
  },
};
export const hasStoredSession = () => storage.getItem(storageKey) !== null;

/** Undefined while the build has no address. */
export const client =
  url && key
    ? createClient(url, key, {
        // The links of the e-mails open the web site, so they must not depend on a secret kept here.
        auth: { storage, storageKey, persistSession: true, autoRefreshToken: true, detectSessionInUrl: false, flowType: "implicit" },
        // A weak connection must end in an answer, for reads and writes alike.
        db: { timeout: 20_000 },
      })
    : undefined;

const listeners = new Set<(signedIn: boolean) => void>();
let known = hasStoredSession();

/** Tells only a change. The client also reports renewed keys and every return to the app. */
function tell(signedIn: boolean) {
  if (signedIn === known) return;
  known = signedIn;
  for (const listener of listeners) listener(signedIn);
}
// SIGNED_OUT also comes when the service refuses to renew the session.
client?.auth.onAuthStateChange((event) => {
  if (event === "SIGNED_OUT") tell(false);
  if (event === "SIGNED_IN") tell(true);
});

export function onSessionChange(listener: (signedIn: boolean) => void) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

export const wait = (time: number) => new Promise<undefined>((resolve) => setTimeout(resolve, time, undefined));

/**
 * The signed in client. Rejects without a session, because a query would then
 * run as a stranger and find an empty shop. Also when an expired session cannot
 * be renewed in time: the client itself tries for half a minute.
 */
export async function openSession(): Promise<{ db: Database; user: User; token: string }> {
  const session = (await Promise.race([client?.auth.getSession(), wait(12_000)]))?.data.session;
  if (!client || !session) throw new Error("no session");
  return { db: client, user: session.user, token: session.access_token };
}

/** Leaves the account on this phone, also without a connection. */
export async function closeSession() {
  await Promise.race([client?.auth.signOut({ scope: "local" }).catch(() => undefined), wait(4_000)]);
  storage.removeItem(storageKey);
  tell(false);
}
