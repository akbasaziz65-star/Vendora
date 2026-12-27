"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { Database } from "./api";
import { isId, isText } from "./checks";
import { isKind } from "./kinds";
import { photoTypes, largestPhoto } from "./photos";
import type {
  Draft, ListingRefusal, ListingSaved, ListingValues, Marketplace, Permission, ShopSettings, Tone,
} from "./types";

/* Every export can be called by anybody with any value, whatever the types say.
   Each checks its input; row level security and the column grants of the
   database decide whose rows and which columns.
   What takes long is not here: agentClient.ts asks the agent. */

async function asSeller<Result>(work: (db: Database, userId: string) => Promise<Result>) {
  const db = await createClient();
  const user = (await db?.auth.getUser())?.data.user;
  if (!db || !user) redirect("/giris");
  const saved = await work(db, user.id);
  // Also after a failure: the screen shows what is stored.
  refresh();
  return saved;
}

const isTone = (value: unknown): value is Tone => value === "friendly" || value === "formal";
const isMarketplace = (value: unknown): value is Marketplace =>
  value === "trendyol" || value === "hepsiburada" || value === "etsy";

export async function decideDrafts(ids: readonly string[], decision: Draft["decision"], tone: Tone): Promise<boolean> {
  if (!Array.isArray(ids) || !ids.length || ids.length > 300 || !ids.every(isId)) return false;
  if (!["pending", "approved", "rejected"].includes(decision) || !isTone(tone)) return false;
  return asSeller(async (db) => {
    let query = db
      .from("drafts")
      .update({ decision, approved_tone: decision === "approved" ? tone : null })
      .in("id", ids)
      .is("sent_at", null);
    // What the agent is not sure about is approved one by one.
    if (decision === "approved" && ids.length > 1) query = query.is("warning", null);
    const { data, error } = await query.select("id");
    return !error && data.length === ids.length;
  });
}

export async function editDraft(draft: Draft): Promise<boolean> {
  if (!isId(draft?.id)) return false;
  let values;
  if (draft.type === "answer") {
    const { friendly, formal } = draft.answers ?? {};
    // One tone may be missing, not both.
    if (!isText(friendly, 2000) && !isText(formal, 2000)) return false;
    values = { answer_friendly: String(friendly ?? ""), answer_formal: String(formal ?? "") };
  } else {
    const { title, description, price } = draft;
    if (!isText(title, 120) || !isText(description, 2000)) return false;
    if (typeof price !== "number" || !(price > 0 && price < 1e10)) return false;
    values = { title: title.trim(), description, price };
  }
  return asSeller(async (db) => {
    const { data, error } = await db
      .from("drafts")
      .update(values)
      .eq("id", draft.id)
      .eq("type", draft.type)
      .eq("decision", "pending")
      .select("id");
    return !error && data.length === 1;
  });
}

export async function setAlertStatus(id: string, status: "open" | "handled" | "dismissed"): Promise<boolean> {
  if (!isId(id) || !["open", "handled", "dismissed"].includes(status)) return false;
  return asSeller(async (db) => {
    const { data, error } = await db.from("alerts").update({ status }).eq("id", id).select("id");
    return !error && data.length === 1;
  });
}

const permissionColumns: Record<Permission, string> = { read: "can_read", questions: "can_answer", publish: "can_publish" };

export async function setPermission(marketplace: Marketplace, permission: Permission, allowed: boolean): Promise<boolean> {
  if (!isMarketplace(marketplace) || !Object.hasOwn(permissionColumns, permission) || typeof allowed !== "boolean") return false;
  return asSeller((db) => updateStore(db, marketplace, { [permissionColumns[permission]]: allowed }));
}

/** Cuts a connection, or takes that back. It cannot make a new one. */
export async function setConnected(marketplace: Marketplace, connected: boolean): Promise<boolean> {
  if (!isMarketplace(marketplace) || typeof connected !== "boolean") return false;
  return asSeller((db) => updateStore(db, marketplace, { disconnected_at: connected ? null : new Date().toISOString() }));
}

async function updateStore(db: Database, marketplace: Marketplace, values: Record<string, unknown>) {
  const { data, error } = await db
    .from("marketplace_connections")
    .update(values)
    .eq("marketplace", marketplace)
    .select("marketplace");
  return !error && data.length === 1;
}

/** Marks the advice of a summary the seller wants carried out. */
export async function requestPoints(summaryId: string, points: readonly string[]): Promise<boolean> {
  if (!isId(summaryId) || !Array.isArray(points) || points.length > 20) return false;
  if (!points.every((point) => isText(point, 40))) return false;
  return asSeller(async (db) => {
    const { data, error } = await db.from("weekly_summaries").update({ requested: points }).eq("id", summaryId).select("id");
    return !error && data.length === 1;
  });
}

export async function saveSettings(
  settings: ShopSettings,
  profile: { fullName: string; storeName: string },
): Promise<boolean> {
  const { tone, ...switches } = settings ?? {};
  const { bilingual, autoDraft, warnWhenUnsure, notifyQueue, notifyAlerts, summaryMail } = switches;
  const all = [bilingual, autoDraft, warnWhenUnsure, notifyQueue, notifyAlerts, summaryMail];
  if (!isTone(tone) || !all.every((value) => typeof value === "boolean")) return false;
  if (!isText(profile?.fullName, 120) || !isText(profile?.storeName, 120)) return false;

  return asSeller(async (db, userId) => {
    const [own, shop] = await Promise.all([
      db
        .from("profiles")
        .update({ full_name: profile.fullName.trim(), store_name: profile.storeName.trim() })
        .eq("id", userId)
        .select("id"),
      db
        .from("shop_settings")
        .update({
          tone,
          bilingual,
          auto_draft: autoDraft,
          warn_when_unsure: warnWhenUnsure,
          notify_queue: notifyQueue,
          notify_alerts: notifyAlerts,
          summary_mail: summaryMail,
        })
        // The database refuses an update without a condition.
        .not("shop_id", "is", null)
        .select("shop_id"),
    ]);
    return !own.error && !shop.error && own.data.length === 1 && shop.data.length === 1;
  });
}

/** An address the browser may send one photo to. It never sees a key. */
export async function startPhoto(type: string, size: number): Promise<{ path: string; url: string } | undefined> {
  if (typeof type !== "string" || !Object.hasOwn(photoTypes, type)) return undefined;
  if (typeof size !== "number" || !(size > 0 && size <= largestPhoto)) return undefined;
  const db = await createClient();
  const user = (await db?.auth.getUser())?.data.user;
  if (!db || !user) redirect("/giris");
  const path = `${user.id}/${crypto.randomUUID()}.${photoTypes[type]}`;
  const { data } = await db.storage.from("product-photos").createSignedUploadUrl(path);
  return data ? { path, url: data.signedUrl } : undefined;
}

/** Once the photo has arrived it becomes a draft without text. */
export async function addPhoto(path: string): Promise<boolean> {
  const [owner, file, ...rest] = typeof path === "string" ? path.split("/") : [];
  const [id, ending] = file?.split(".") ?? [];
  if (rest.length || !isId(id) || !Object.values(photoTypes).includes(ending)) return false;
  return asSeller(async (db, userId) => {
    if (owner !== userId) return false;
    const bucket = db.storage.from("product-photos");
    const [{ data: stored }, { data: shop }] = await Promise.all([
      bucket.info(path),
      db.from("shops").select("id").maybeSingle(),
    ]);
    if (!stored || !shop) return false;
    const { error } = await db.from("products").insert({ id, shop_id: shop.id, photo_path: path });
    if (!error || error.code === "23505") return true;
    await bucket.remove([path]);
    return false;
  });
}

const listingRefusal = (value: unknown): ListingRefusal => (value === "missing" || value === "running" ? value : "failed");

/** The seller's own text. `submit` sends it to the queue; nothing is published. */
export async function saveListing(
  id: string,
  values: ListingValues,
  submit: boolean,
): Promise<{ saved: ListingSaved } | { refused: ListingRefusal }> {
  const { title, description, kind, price, stock, marketplaces } = values ?? {};
  const right =
    isId(id) &&
    isText(title, 120) &&
    typeof description === "string" && description.length <= 2000 &&
    isKind(kind) &&
    (price === undefined || (typeof price === "number" && price >= 0.01 && price < 1e10)) &&
    (stock === undefined || (Number.isInteger(stock) && stock >= 0 && stock <= 1_000_000)) &&
    Array.isArray(marketplaces) && marketplaces.length <= 3 && marketplaces.every(isMarketplace) &&
    typeof submit === "boolean";
  if (!right) return { refused: "failed" };
  return asSeller(async (db) => {
    const { data, error } = await db.rpc("save_listing", {
      product: id, title, description, kind, price: price ?? null, stock: stock ?? null, marketplaces, submit,
    });
    return !error && data?.saved ? { saved: data.saved as ListingSaved } : { refused: listingRefusal(data?.refused) };
  });
}

/** Files nobody uses any more. A file that stays behind harms nothing. */
async function dropPhoto(db: Database, path: string | null | undefined) {
  if (!path) return;
  const { error } = await db.storage.from("product-photos").remove([path]);
  if (error) console.error("photo not removed");
}

/** Puts an uploaded photo in the place of the last one. */
export async function changePhoto(id: string, path: string): Promise<"saved" | ListingRefusal> {
  if (!isId(id) || !isText(path, 200)) return "failed";
  return asSeller(async (db, userId) => {
    const { data, error } = await db.rpc("change_listing_photo", { product: id, path });
    if (!error && data?.saved) {
      await dropPhoto(db, data.old);
      return "saved";
    }
    // Only a sure "no" makes the new file useless, and never one that a product shows.
    if (data?.refused && path.startsWith(`${userId}/`)) {
      const { data: used } = await db.from("products").select("id").eq("photo_path", path).limit(1);
      if (used && !used.length) await dropPhoto(db, path);
    }
    return listingRefusal(data?.refused);
  });
}

/** Removes the product, its waiting draft and its photo. Opens the list when it worked. */
export async function removeListing(id: string): Promise<ListingRefusal> {
  if (!isId(id)) return "missing";
  const db = await createClient();
  const user = (await db?.auth.getUser())?.data.user;
  if (!db || !user) redirect("/giris");
  const { data, error } = await db.rpc("remove_listing", { product: id });
  if (error || !data?.saved) return listingRefusal(data?.refused);
  await dropPhoto(db, data.old);
  // From here and not in the browser: the page of the product no longer exists.
  redirect("/panel/ilanlar?kaldirildi=1");
}

/** Leaves an empty shop on the free plan. Settings and own photos stay. */
export async function clearSample(): Promise<boolean> {
  return asSeller(async (db) => !(await db.rpc("clear_sample")).error);
}

export async function deleteChat(id: string): Promise<boolean> {
  if (!isId(id)) return false;
  return asSeller(async (db) => (await db.rpc("delete_chat", { chat: id })).data === true);
}
