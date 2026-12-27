import "server-only";
import { createClient } from "@/lib/supabase/server";
import { isSameOrigin } from "./sameOrigin";

export type Database = NonNullable<Awaited<ReturnType<typeof createClient>>>;

/** A question has 1000 characters. Everything longer is not from the panel. */
const largestBody = 16 * 1024;
const headers = { "cache-control": "private, no-store" };
const refuse = (status: number, error: string) => Response.json({ error }, { status, headers });

async function readBody(request: Request) {
  const text = await request.text();
  if (text.length > largestBody) return undefined;
  try {
    const body: unknown = JSON.parse(text);
    return typeof body === "object" && body && !Array.isArray(body) ? (body as Record<string, unknown>) : undefined;
  } catch {
    return undefined;
  }
}

/**
 * The frame of every route under app/api/panel: only a page of this site, only
 * JSON and only with a session. `work` still checks each value; row level
 * security decides whose rows. A fault is told by its status alone.
 */
export async function answerSeller(
  request: Request,
  work: (db: Database, body: Record<string, unknown>) => Promise<unknown>,
): Promise<Response> {
  if (!isSameOrigin(request)) return refuse(403, "origin");
  if (!/^application\/json\s*(;|$)/i.test(request.headers.get("content-type") ?? "")) return refuse(415, "type");
  if (Number(request.headers.get("content-length")) > largestBody) return refuse(413, "size");
  try {
    const db = await createClient();
    const user = (await db?.auth.getUser())?.data.user;
    if (!db || !user) return refuse(401, "session");
    const body = await readBody(request);
    if (!body) return refuse(400, "body");
    return Response.json(await work(db, body), { headers });
  } catch {
    // The error may quote a value, so only the place is logged.
    console.error(`panel route failed: ${new URL(request.url).pathname}`);
    return refuse(500, "failed");
  }
}
