import { askAgent } from "@/lib/panel/agent";
import { handle, preflight } from "@/lib/panel/mobileRoute";

export const runtime = "nodejs";
/** Longer than a quick question in lib/ai/openrouter.ts, like app/api/panel/ask-agent. */
export const maxDuration = 40;

export const OPTIONS = preflight;

/** Answers a question. `chatId` is null for a new chat. */
export const POST = (request: Request) =>
  handle(request, (db, { chatId, text }) => askAgent(db, chatId, text));
