import { answerSeller } from "@/lib/panel/api";
import { isId } from "@/lib/panel/checks";
import { getChat } from "@/lib/panel/queries";

export function POST(request: Request) {
  return answerSeller(request, async (db, { id }) => (isId(id) ? getChat(db, id) : null));
}
