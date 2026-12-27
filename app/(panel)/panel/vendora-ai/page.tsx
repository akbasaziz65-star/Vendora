import type { Metadata } from "next";
import { AssistantView } from "@/components/panel/assistant/AssistantView";
import { chatWriter } from "@/lib/ai/config";
import { dateRange, lastSevenDays } from "@/lib/panel/format";
import { getChats, getShop } from "@/lib/panel/queries";

export const metadata: Metadata = { title: "Vendora AI — Vendora" };

/** Seconds. A free question takes about 20 at worst, see lib/ai/openrouter.ts. */
export const maxDuration = 40;

export default async function AssistantPage() {
  const [chats, { now, sample }] = await Promise.all([getChats(), getShop()]);
  const week = lastSevenDays(now);
  // Only whether there is a key, never the key.
  return <AssistantView chats={chats} week={dateRange(week[0], week[6])} sample={sample} connected={Boolean(chatWriter)} />;
}
