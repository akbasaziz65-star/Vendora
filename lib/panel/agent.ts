import "server-only";
import { chatQuestion, readReply } from "@/lib/ai/chat";
import { chatWriter, photoWriter } from "@/lib/ai/config";
import { listingQuestion, readListing } from "@/lib/ai/listing";
import { ask } from "@/lib/ai/openrouter";
import { answerFrom, readQuestion, shopFacts } from "./answers";
import { isId, isText } from "./checks";
import { photoTypes } from "./photos";
import { readShop, type Database } from "./reads";
import type { ChatRefusal, ChatResult, WriteResult } from "./types";

/* The long work of the agent, behind the routes of the panel (app/api/panel) and
   of the phone app (app/api/mobile): the same code, so the same quotas. The
   caller has checked the session of `db`, the values are checked here. */

/** What the model takes in one piece. Photos of this site are far smaller. */
const largestForModel = 6 * 1024 * 1024;
const refusals: readonly WriteResult[] = ["missing", "written", "running", "month", "day", "site_day", "minute"];

/**
 * The agent writes a draft from the photo. The database hands out the attempt
 * and counts it before the model is asked, and the draft waits for the seller.
 */
export async function writeListing(db: Database, productId: unknown): Promise<WriteResult> {
  if (!isId(productId)) return "missing";
  const writer = photoWriter;
  if (!writer) return "not_connected";
  const { data: claim, error } = await db.rpc("claim_listing", { product: productId });
  if (error || !claim) return "failed";
  if (!claim.request) return refusals.find((refusal) => refusal === claim.refused) ?? "failed";

  const give = async (result: WriteResult, reason: string) => {
    // The code only, for the logs of the host.
    console.error(`listing not written: ${reason}`);
    await db.rpc("fail_listing", { request: claim.request, reason });
    return result;
  };
  try {
    const { data: photo } = await db.storage.from("product-photos").download(claim.photo);
    const type = Object.keys(photoTypes).find((name) => claim.photo.endsWith(`.${photoTypes[name]}`));
    if (!photo || !type) return await give("failed", "photo");
    if (photo.size > largestForModel) return await give("large", "large");

    const image = `data:${type};base64,${Buffer.from(await photo.arrayBuffer()).toString("base64")}`;
    const answer = await ask(writer, { ...listingQuestion(claim.tone), image });
    if (!answer.ok) return await give(answer.reason === "limit" || answer.reason === "service" ? "provider_limit" : "failed", answer.reason);

    const listing = readListing(answer.text);
    if (!listing) return await give("failed", "answer");
    if (listing === "no_product") return await give("no_product", "no_product");

    const saved = await db.rpc("finish_listing", { request: claim.request, ...listing });
    return saved.data === true ? "done" : await give("failed", "save");
  } catch {
    return give("failed", "error");
  }
}

const chatRefusals: readonly ChatRefusal[] = ["missing", "chats", "full", "minute", "running", "day", "site_day"];

/**
 * Answers a question of the seller: from the tables when it is known, otherwise
 * by the model. Question and answer are stored together, a failed one not at all.
 */
export async function askAgent(db: Database, chatId: unknown, text: unknown): Promise<ChatResult> {
  if ((chatId !== null && !isId(chatId)) || !isText(text, 1000)) return { refused: "missing" };
  const question = text.trim();
  const outcome = ({ data, error }: { data: { chat?: string; refused?: string } | null; error: unknown }): ChatResult => {
    if (!error && data?.chat) return { chat: data.chat };
    return { refused: chatRefusals.find((refusal) => refusal === data?.refused) ?? "failed" };
  };
  let request: string | undefined;
  const give = async (refused: ChatRefusal, reason: string): Promise<ChatResult> => {
    // The code only, for the logs of the host.
    console.error(`question not answered: ${reason}`);
    if (request) await db.rpc("fail_listing", { request, reason });
    return { refused };
  };
  try {
    const shop = await readShop(db);
    const known = readQuestion(question);
    if (known) {
      const { text: answer, ranking, after, period } = await answerFrom(db, known, shop);
      return outcome(await db.rpc("save_ready_answer", {
        chat: chatId, question, answer, ranking: ranking ? { rows: ranking, after, period } : null,
      }));
    }

    if (!chatWriter) return { refused: "not_connected" };
    const claim = await db.rpc("claim_chat", { chat: chatId });
    if (claim.error || !claim.data?.request) return outcome({ data: claim.data, error: claim.error });
    request = claim.data.request as string;

    const [facts, { data: last }] = await Promise.all([
      shopFacts(db, shop.now),
      chatId
        ? db.from("chat_messages").select("from:sender, text:body").eq("chat_id", chatId).order("id", { ascending: false }).limit(6)
        : { data: [] },
    ]);
    const before = ((last ?? []) as { from: "seller" | "agent"; text: string }[]).reverse();
    const answer = await ask(chatWriter, { ...chatQuestion(question, before, facts), unkept: true, quick: true });
    // For the seller a slow service is a busy one. The log keeps the real reason.
    if (!answer.ok) return await give(["limit", "service", "timeout"].includes(answer.reason) ? "busy" : "failed", answer.reason);
    const reply = readReply(answer.text);
    if (!reply) return await give("failed", "answer");
    const saved = outcome(await db.rpc("finish_chat", { request, chat: chatId, question, answer: reply }));
    return "chat" in saved || saved.refused === "missing" ? saved : await give("failed", "save");
  } catch {
    return give("failed", "error");
  }
}
