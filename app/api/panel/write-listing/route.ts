import { writeListing } from "@/lib/panel/agent";
import { answerSeller } from "@/lib/panel/api";

/** Seconds. With new tries the agent needs up to 90 for a photo, see lib/ai/openrouter.ts. */
export const maxDuration = 100;

export function POST(request: Request) {
  return answerSeller(request, (db, { id }) => writeListing(db, id));
}
