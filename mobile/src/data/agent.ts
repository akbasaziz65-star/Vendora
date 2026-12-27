import type { ChatRefusal, ChatResult, WriteResult } from "@/lib/panel/types";
import { client, closeSession, openSession, siteUrl } from "./session";

/* What needs the key of the model runs on the web site, see app/api/mobile. */

/** Records, so that the compiler asks for a new one here as well. */
const writeResults: Record<WriteResult, true> = {
  done: true, not_connected: true, missing: true, written: true, running: true, month: true, day: true, site_day: true,
  minute: true, provider_limit: true, large: true, no_product: true, failed: true,
};
const chatRefusals: Record<ChatRefusal, true> = {
  not_connected: true, missing: true, chats: true, full: true, minute: true, running: true, day: true, site_day: true,
  busy: true, failed: true,
};
const isOneOf = <Name extends string>(names: Record<Name, true>, value: unknown): value is Name =>
  typeof value === "string" && Object.hasOwn(names, value);

/** For a token the site no longer takes. When it cannot be renewed the session has ended, and onChange tells. */
async function renewed() {
  const error = (await client?.auth.refreshSession())?.error;
  if (error?.status && [400, 401, 403].includes(error.status)) await closeSession();
  return !error;
}

/** The body of the answer. "failed" when the site refuses, "offline" when it is not there. */
async function post(path: string, body: object, patience: number): Promise<Record<string, unknown> | "failed" | "offline"> {
  const ask = async () =>
    fetch(`${siteUrl}/api/mobile/${path}`, {
      method: "POST",
      headers: { authorization: `Bearer ${(await openSession()).token}`, "content-type": "application/json" },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(patience),
    });
  if (!siteUrl) return "offline";
  try {
    let response = await ask();
    // Refused before anything was counted, so asking again is safe.
    if (response.status === 401 && (await renewed())) response = await ask();
    if (response.status === 404 || response.status >= 500) return "offline";
    if (!response.ok) return "failed";
    const answer: unknown = await response.json();
    return typeof answer === "object" && answer !== null ? (answer as Record<string, unknown>) : "offline";
  } catch {
    return "offline";
  }
}

/* A little longer than maxDuration of each endpoint. */
export async function writeListing(productId: string): Promise<WriteResult | "offline"> {
  const answer = await post("ilan", { productId }, 110_000);
  if (typeof answer === "string") return answer;
  return isOneOf(writeResults, answer.result) ? answer.result : "offline";
}

export async function askAgent(chatId: string | null, text: string): Promise<ChatResult | { refused: "offline" }> {
  const answer = await post("sohbet", { chatId, text }, 50_000);
  if (typeof answer === "string") return { refused: answer };
  if (typeof answer.chat === "string") return { chat: answer.chat };
  return { refused: isOneOf(chatRefusals, answer.refused) ? answer.refused : "offline" };
}
