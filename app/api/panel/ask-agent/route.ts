import { askAgent } from "@/lib/panel/agent";
import { answerSeller } from "@/lib/panel/api";

/** Seconds. A free question takes about 20 at worst, see lib/ai/openrouter.ts. */
export const maxDuration = 40;

export function POST(request: Request) {
  return answerSeller(request, (db, { chatId, text }) => askAgent(db, chatId, text));
}
