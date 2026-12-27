import { isId } from "@/lib/panel/checks";
import {
  readListing, readListings, readOrders, readOverview, readProfile, readShop, readShopState, readSummaries,
  readSummary, readUsage, readWholeChats, sellerOf, type ShopNow,
} from "@/lib/panel/reads";
import { shrinkPhoto } from "@/lib/panel/shrinkPhoto";
import * as writes from "@/lib/panel/writes";
import { askAgent, writeListing } from "./agent";
import { auth } from "./auth";
import type { Api } from "./contract";
import { onSessionChange, openSession } from "./session";

/* The real shop. Queries, checks and rules are the ones of the web panel, in
   lib/panel/reads.ts and writes.ts. */

/** The row of the shop on its way: reads that start together ask for it once. */
let shopOnItsWay: Promise<ShopNow> | undefined;
const forgetShop = () => { shopOnItsWay = undefined; };
onSessionChange(forgetShop);

function shop() {
  if (shopOnItsWay) return shopOnItsWay;
  const mine = openSession().then(({ db }) => readShop(db));
  shopOnItsWay = mine;
  const done = () => { if (shopOnItsWay === mine) forgetShop(); };
  mine.then(done, done);
  return mine;
}

const asSeller: writes.Open = async (work) => {
  const { db, user } = await openSession();
  try {
    return await work(db, user.id);
  } finally {
    // What was asked before the change must not answer after it.
    forgetShop();
  }
};

/** Without a session or a connection nothing was saved. */
async function attempt<Result>(work: Promise<Result>, failed: Result): Promise<Result> {
  try {
    return await work;
  } catch {
    return failed;
  }
}

/** Drawn anew and smaller, then straight to the storage, then a product. */
async function storePhoto(photo: Blob) {
  const copy = await shrinkPhoto(photo);
  const target = copy && (await writes.startPhoto(asSeller, copy.type, copy.size));
  if (!copy || !target) return undefined;
  const { ok } = await fetch(target.url, {
    method: "PUT",
    body: copy,
    headers: { "content-type": copy.type },
    signal: AbortSignal.timeout(120_000),
  });
  // The file is named after the product.
  return ok && (await writes.addPhoto(asSeller, target.path)) ? target.path.split(/[/.]/)[1] : undefined;
}

export const supabaseApi: Api = {
  auth,

  async seller() {
    const { db } = await openSession();
    // Like the panel, asks the service whether the session still counts. When
    // it was closed elsewhere the client signs out here.
    const [account, profile] = await Promise.all([db.auth.getUser(), readProfile(db)]);
    const error = account.error ?? profile.error;
    if (error) throw new Error(`profile query failed: ${error.code}`);
    return sellerOf(account.data.user?.email, profile.data);
  },
  shop,
  async shopState() {
    const now = shop();
    // Without a session nobody waits for it, and a lost failure would be reported as a crash.
    now.catch(() => undefined);
    return readShopState((await openSession()).db, now);
  },
  async overview() {
    const [{ db }, { now }] = await Promise.all([openSession(), shop()]);
    return readOverview(db, now, readSummaries(db));
  },
  async usage() {
    const [{ db }, now] = await Promise.all([openSession(), shop()]);
    return readUsage(db, now);
  },
  orders: async (limit) => readOrders((await openSession()).db, limit),
  listings: async () => readListings((await openSession()).db),
  listing: async (id) => (isId(id) ? readListing((await openSession()).db, id) : undefined),
  async summary() {
    const { db } = await openSession();
    return readSummary(db, await readSummaries(db));
  },
  async chats() {
    const [{ db }, now] = await Promise.all([openSession(), shop()]);
    return readWholeChats(db, now);
  },

  decideDrafts: (ids, decision, tone) => attempt(writes.decideDrafts(asSeller, ids, decision, tone), false),
  editDraft: (draft) => attempt(writes.editDraft(asSeller, draft), false),
  setAlertStatus: (id, status) => attempt(writes.setAlertStatus(asSeller, id, status), false),
  setPermission: (marketplace, permission, allowed) =>
    attempt(writes.setPermission(asSeller, marketplace, permission, allowed), false),
  setConnected: (marketplace, connected) => attempt(writes.setConnected(asSeller, marketplace, connected), false),
  requestPoints: (summaryId, points) => attempt(writes.requestPoints(asSeller, summaryId, points), false),
  saveSettings: (settings, profile) => attempt(writes.saveSettings(asSeller, settings, profile), false),
  saveListing: (id, values, submit) =>
    attempt<Awaited<ReturnType<Api["saveListing"]>>>(writes.saveListing(asSeller, id, values, submit), { refused: "failed" }),
  removeListing: (id) => attempt<Awaited<ReturnType<Api["removeListing"]>>>(writes.removeListing(asSeller, id), "failed"),
  addPhoto: (photo) => attempt(storePhoto(photo), undefined),
  writeListing,
  askAgent,
  deleteChat: (id) => attempt(writes.deleteChat(asSeller, id), false),
};
