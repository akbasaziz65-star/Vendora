import type { Chat, ChatResult, WriteResult } from "./types";

/* What the browser asks the agent. These are requests of their own and not
   server actions: React runs actions one after the other and shows no newer page
   meanwhile, so a long answer would hold up every other change.

   None of them renders the page again. After "done" or a new answer the caller
   does that with `router.refresh()`. A lost connection and a fault of the server
   throw; what the agent refused is part of the result. */

async function post<Result>(path: string, body: object, timeout: number): Promise<Result> {
  const response = await fetch(path, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
    credentials: "same-origin",
    cache: "no-store",
    redirect: "error",
    signal: AbortSignal.timeout(timeout),
  });
  if (response.status === 401) {
    window.location.assign("/giris");
    // The user may cancel navigation when there are unsaved fields.
    throw new Error("session expired");
  }
  if (!response.ok) throw new Error(`panel request failed: ${response.status}`);
  return (await response.json()) as Result;
}

/** Has the agent write a draft from the photo of a product. Takes up to 100 seconds. */
export const writeListing = (id: string) => post<WriteResult>("/api/panel/write-listing", { id }, 110_000);

/** Asks in a chat, or opens a new one with `null`. Takes up to 40 seconds. */
export const askAgent = (chatId: string | null, text: string) =>
  post<ChatResult>("/api/panel/ask-agent", { chatId, text }, 50_000);

/** One chat with its messages. Null when it does not exist or belongs to somebody else. */
export const loadChat = (id: string) => post<Chat | null>("/api/panel/load-chat", { id }, 10_000);
