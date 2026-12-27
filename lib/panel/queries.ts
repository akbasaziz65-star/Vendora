import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import { photoUrls } from "./photoUrls";
import {
  readChat, readChats, readListing, readListings, readOrders, readOverview, readShop, readShopState, readSummaries, readSummary, readUsage,
  type Database, type PhotoUrls,
} from "./reads";
import { getSeller } from "./session";

/* Reads of the panel, see reads.ts. What a page and its layout share is asked once. */

/** Nobody without a session gets as far as a query. */
const database = cache(async () => {
  await getSeller();
  return (await createClient())!;
});

export const getShop = cache(async () => readShop(await database()));
/** What the frame needs on every page. */
export const getShopState = cache(async () => readShopState(await database(), getShop()));
const getSummaries = cache(async () => readSummaries(await database()));

export const getOrders = async (limit: number) => readOrders(await database(), limit);
/** The seller comes from the checked session, see photoUrls.ts. */
const photos: PhotoUrls = async (db, paths) => photoUrls(db, (await getSeller()).id, paths);
export const getListings = async () => readListings(await database(), photos);
/** Undefined when it does not exist or belongs to somebody else. */
export const getListing = async (id: string) => readListing(await database(), id, photos);

export async function getOverview() {
  const [db, { now }] = await Promise.all([database(), getShop()]);
  return readOverview(db, now, getSummaries());
}

/** Undefined until the first week is written. */
export async function getSummary() {
  const [db, summaries] = await Promise.all([database(), getSummaries()]);
  return readSummary(db, summaries);
}

export async function getUsage() {
  const [db, shop] = await Promise.all([database(), getShop()]);
  return readUsage(db, shop);
}

export async function getChats() {
  const [db, shop] = await Promise.all([database(), getShop()]);
  return readChats(db, shop);
}

/** Null when it does not exist or belongs to somebody else. */
export const getChat = async (db: Database, id: string) => readChat(db, id, getShop());
