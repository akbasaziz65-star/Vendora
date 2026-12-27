import "server-only";
import { createClient, isAuthRetryableFetchError } from "@supabase/supabase-js";
import { supabaseConfig } from "@/lib/supabase/config";
import type { Database } from "./reads";

/* Around both endpoints of the phone app (app/api/mobile). A request counts
   only with the access token of the seller; cookies are never read, so no other
   page can act in the name of somebody who is signed in to the site. */

/** Where Capacitor serves the app on Android. */
const appOrigin = "https://localhost";
/** A question of 1000 characters is at most 6 KB, also when every one is escaped. */
const largestBody = 16 * 1024;

const headers = {
  "access-control-allow-origin": appOrigin,
  vary: "Origin",
  "cache-control": "no-store",
};
const refuse = (status: number, error: string) => Response.json({ error }, { status, headers });

export function preflight(request: Request) {
  if (request.headers.get("origin") !== appOrigin) return refuse(403, "origin");
  return new Response(null, {
    status: 204,
    headers: {
      ...headers,
      "access-control-allow-methods": "POST",
      "access-control-allow-headers": "authorization, content-type",
      "access-control-max-age": "86400",
    },
  });
}

/** Stops reading at the limit, whatever the request says about its length. */
async function readBody(request: Request) {
  if (Number(request.headers.get("content-length")) > largestBody) return undefined;
  const reader = request.body?.getReader();
  const decoder = new TextDecoder();
  let text = "";
  let size = 0;
  for (;;) {
    const part = await reader?.read();
    if (!part || part.done) return text + decoder.decode();
    size += part.value.byteLength;
    if (size > largestBody) {
      await reader?.cancel();
      return undefined;
    }
    text += decoder.decode(part.value, { stream: true });
  }
}

/** Row level security and the functions of the database see the seller of the token. */
async function signedIn(url: string, key: string, token: string) {
  const db = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global: { headers: { authorization: `Bearer ${token}` } },
  });
  const { data, error } = await db.auth.getUser(token);
  // An outage says nothing about the token.
  if (isAuthRetryableFetchError(error)) return "down";
  return error || !data.user ? undefined : db;
}

/** `work` gets a body that is an object and nothing more: it checks the values. */
export async function handle(request: Request, work: (db: Database, body: Record<string, unknown>) => Promise<object>) {
  // Without an Origin it is no browser. The token decides either way.
  const origin = request.headers.get("origin");
  if (origin !== null && origin !== appOrigin) return refuse(403, "origin");
  const token = /^Bearer ([\w-]+\.[\w-]+\.[\w-]+)$/i.exec(request.headers.get("authorization") ?? "")?.[1];
  if (!token) return refuse(401, "session");
  if (!supabaseConfig) return refuse(503, "not_connected");
  try {
    const db = await signedIn(supabaseConfig.url, supabaseConfig.key, token);
    if (!db) return refuse(401, "session");
    if (db === "down") return refuse(503, "account_service");

    const text = await readBody(request);
    if (text === undefined) return refuse(413, "too_large");
    let body: unknown;
    try {
      body = JSON.parse(text);
    } catch {
      return refuse(400, "body");
    }
    if (typeof body !== "object" || body === null || Array.isArray(body)) return refuse(400, "body");
    return Response.json(await work(db, body as Record<string, unknown>), { headers });
  } catch {
    // The token must not reach the logs through a message.
    console.error("mobile request failed");
    return refuse(500, "failed");
  }
}
