"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import * as agent from "./agent";
import type {
  ChatResult, Draft, ListingRefusal, ListingSaved, ListingValues, Marketplace, Permission, ShopSettings, Tone, WriteResult,
} from "./types";
import * as writes from "./writes";

/* The writes of the panel, see writes.ts and agent.ts. Every export can be
   called by anybody with any value, whatever the types say; the functions
   behind them check it. Nothing else may be exported from here. */

const withSeller: writes.Open = async (work) => {
  const db = await createClient();
  const user = (await db?.auth.getUser())?.data.user;
  if (!db || !user) redirect("/giris");
  return work(db, user.id);
};

const asSeller: writes.Open = async (work) => {
  const saved = await withSeller(work);
  // Also after a failure: the screen shows what is stored.
  refresh();
  return saved;
};

export async function decideDrafts(ids: readonly string[], decision: Draft["decision"], tone: Tone): Promise<boolean> {
  return writes.decideDrafts(asSeller, ids, decision, tone);
}

export async function editDraft(draft: Draft): Promise<boolean> {
  return writes.editDraft(asSeller, draft);
}

export async function setAlertStatus(id: string, status: "open" | "handled" | "dismissed"): Promise<boolean> {
  return writes.setAlertStatus(asSeller, id, status);
}

export async function setPermission(marketplace: Marketplace, permission: Permission, allowed: boolean): Promise<boolean> {
  return writes.setPermission(asSeller, marketplace, permission, allowed);
}

/** Cuts a connection, or takes that back. It cannot make a new one. */
export async function setConnected(marketplace: Marketplace, connected: boolean): Promise<boolean> {
  return writes.setConnected(asSeller, marketplace, connected);
}

/** Marks the advice of a summary the seller wants carried out. */
export async function requestPoints(summaryId: string, points: readonly string[]): Promise<boolean> {
  return writes.requestPoints(asSeller, summaryId, points);
}

export async function saveSettings(
  settings: ShopSettings,
  profile: { fullName: string; storeName: string },
): Promise<boolean> {
  return writes.saveSettings(asSeller, settings, profile);
}

/** An address the browser may send one photo to. It never sees a key. */
export async function startPhoto(type: string, size: number): Promise<{ path: string; url: string } | undefined> {
  return writes.startPhoto(withSeller, type, size);
}

/** Once the photo has arrived it becomes a draft without text. */
export async function addPhoto(path: string): Promise<boolean> {
  return writes.addPhoto(asSeller, path);
}

/** The seller's own text. `submit` sends it to the queue; nothing is published. */
export async function saveListing(
  id: string,
  values: ListingValues,
  submit: boolean,
): Promise<{ saved: ListingSaved } | { refused: ListingRefusal }> {
  return writes.saveListing(asSeller, id, values, submit);
}

/** Puts an uploaded photo in the place of the last one. */
export async function changePhoto(id: string, path: string): Promise<"saved" | ListingRefusal> {
  return writes.changePhoto(asSeller, id, path);
}

/** Removes the product, its waiting draft and its photo. Opens the list when it worked. */
export async function removeListing(id: string): Promise<ListingRefusal> {
  const result = await writes.removeListing(withSeller, id);
  if (result !== "removed") return result;
  // From here and not in the browser: the page of the product no longer exists.
  redirect("/panel/ilanlar?kaldirildi=1");
}

/** The agent writes a draft from the photo. The draft waits for the seller. */
export async function writeListing(productId: string): Promise<WriteResult> {
  return asSeller((db) => agent.writeListing(db, productId));
}

/** Leaves an empty shop on the free plan. Settings and own photos stay. */
export async function clearSample(): Promise<boolean> {
  return asSeller(async (db) => !(await db.rpc("clear_sample")).error);
}

/** Answers a question of the seller, from the tables or by the model. */
export async function askAgent(chatId: string | null, text: string): Promise<ChatResult> {
  return asSeller((db) => agent.askAgent(db, chatId, text));
}

export async function deleteChat(id: string): Promise<boolean> {
  return writes.deleteChat(asSeller, id);
}
