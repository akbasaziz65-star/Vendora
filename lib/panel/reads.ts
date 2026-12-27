import type { SupabaseClient } from "@supabase/supabase-js";
import { dayKey, lastSevenDays, noonOf } from "./format";
import type {
  Alert, Channel, Chat, ChatMessage, Draft, Listing, ListingDetails, Marketplace, Order, OrderStatus, Overview, ProductKind, Sale,
  ShopSettings, ShopState, StoreConnection, Tone, Usage, WeeklySummary,
} from "./types";

/* Reads of the panel, for the web site (queries.ts) and the phone app
   (mobile/src/data). Runs in both, so nothing from next/* and no cookies here:
   the caller brings a client that is signed in. Row level security leaves only
   the rows of the seller, so no query names the shop. */

export type Database = SupabaseClient;
export type ShopNow = { plan: Usage["plan"]; billing: Usage["billing"]; sample: boolean; now: Date; today: Date };

const hour = 60 * 60_000;
const day = 24 * hour;

function rowsOf<Row>({ data, error }: { data: unknown; error: { code: string } | null }) {
  // The code says what failed. The message may quote a value.
  if (error) throw new Error(`panel query failed: ${error.code}`);
  return (data ?? []) as Row[];
}

/**
 * The sample shop stays at the moment it was written. Otherwise its week would
 * run empty and disagree with its own summary after a few days.
 */
export async function readShop(db: Database): Promise<ShopNow> {
  type Row = { plan: Usage["plan"]; billing: Usage["billing"]; sample_since: string | null };
  const [shop] = rowsOf<Row>(await db.from("shops").select("plan, billing, sample_since").limit(1));
  const today = new Date();
  return {
    plan: shop?.plan ?? "free",
    billing: shop?.billing ?? "monthly",
    sample: Boolean(shop?.sample_since),
    now: shop?.sample_since ? new Date(shop.sample_since) : today,
    today,
  };
}

type Profile = { full_name: string | null; store_name: string | null };

/** Row level security leaves only the row of this person. */
export const readProfile = (db: Database) =>
  db.from("profiles").select("full_name, store_name").maybeSingle<Profile>();

export const sellerOf = (email: string | undefined, profile: Profile | null) => ({
  fullName: profile?.full_name || email || "Hesabın",
  /** Empty when the person gave no name. */
  firstName: (profile?.full_name ?? "").split(" ")[0],
  /** As written in the settings, empty when missing. */
  name: profile?.full_name ?? "",
  email: email ?? "",
  storeName: profile?.store_name ?? "",
});

/** What the frame needs on every page. */
export async function readShopState(db: Database, shop: Promise<ShopNow>): Promise<ShopState> {
  const [{ now, today }, drafts, alerts, stores, settings] = await Promise.all([
    shop, readDrafts(db), readAlerts(db, shop), readStores(db), readSettings(db),
  ]);
  return { now, today, drafts, alerts, stores, settings };
}

async function readDrafts(db: Database): Promise<Draft[]> {
  type Product = { id: string; name: string; stock: number | null; kind: ProductKind };
  type Row = {
    id: string; type: Draft["type"]; answer_friendly: string | null; answer_formal: string | null; title: string | null;
    description: string | null; price: number | null; marketplaces: Marketplace[]; warning: string | null;
    decision: "pending" | "approved"; approved_tone: Tone | null; decided_at: string | null; sent_at: string | null;
    created_at: string; product: Product | null;
    question: { customer_name: string; marketplace: Marketplace; body: string; product: Product | null } | null;
  };
  const rows = rowsOf<Row>(
    await db
      .from("drafts")
      .select(
        `id, type, answer_friendly, answer_formal, title, description, price, marketplaces, warning, decision,
         approved_tone, decided_at, sent_at, created_at, product:products(id, name, stock, kind),
         question:questions(customer_name, marketplace, body, product:products(id, name, stock, kind))`,
      )
      .in("decision", ["pending", "approved"])
      // "pending" sorts last, so a long history never pushes out what waits.
      .order("decision", { ascending: false })
      .order("created_at", { ascending: false })
      .limit(300),
  );

  return rows.flatMap((row): Draft[] => {
    const base = {
      id: row.id,
      receivedAt: new Date(row.created_at),
      warning: row.warning ?? undefined,
      decision: row.decision,
      approvedTone: row.approved_tone ?? undefined,
      decidedAt: row.decided_at ? new Date(row.decided_at) : undefined,
      sent: row.sent_at !== null,
    };
    const { question, product } = row;
    if (row.type === "answer") {
      if (!question) return [];
      return [{
        ...base,
        type: "answer",
        customer: question.customer_name,
        marketplace: question.marketplace,
        question: question.body,
        product: question.product
          ? { name: question.product.name, stock: question.product.stock ?? undefined }
          : undefined,
        answers: { friendly: row.answer_friendly ?? "", formal: row.answer_formal ?? "" },
      }];
    }
    if (!product) return [];
    return [{
      ...base,
      type: "listing",
      productId: product.id,
      kind: product.kind,
      title: row.title ?? "",
      description: row.description ?? "",
      price: row.price ?? undefined,
      marketplaces: row.marketplaces,
    }];
  });
}

/** Open ones, and what was handled in the last seven days. */
async function readAlerts(db: Database, shop: Promise<ShopNow>): Promise<Alert[]> {
  type Row = Pick<Alert, "id" | "kind" | "title" | "facts" | "suggestion" | "action"> & {
    status: "open" | "handled"; raised_at: string;
  };
  const { now, today } = await shop;
  const since = new Date(today.getTime() - 7 * day).toISOString();
  const rows = rowsOf<Row>(
    await db
      .from("alerts")
      .select("id, kind, title, facts, suggestion, action, status, raised_at")
      .or(`status.eq.open,and(status.eq.handled,closed_at.gte.${since})`)
      .order("raised_at", { ascending: false })
      .limit(200),
  );
  return rows.map(({ raised_at, ...alert }) => {
    const raisedAt = new Date(raised_at);
    return { ...alert, raisedAt, fresh: now.getTime() - raisedAt.getTime() < day };
  });
}

const marketplaces: readonly Marketplace[] = ["trendyol", "hepsiburada", "etsy"];

async function readStores(db: Database): Promise<StoreConnection[]> {
  type Row = {
    marketplace: Marketplace; account_name: string; product_count: number; synced_at: string | null;
    can_read: boolean; can_answer: boolean; can_publish: boolean; disconnected_at: string | null;
  };
  const rows = rowsOf<Row>(
    await db
      .from("marketplace_connections")
      .select("marketplace, account_name, product_count, synced_at, can_read, can_answer, can_publish, disconnected_at"),
  );
  return marketplaces.map((marketplace) => {
    const row = rows.find((other) => other.marketplace === marketplace);
    return {
      marketplace,
      account: row && {
        name: row.account_name,
        products: row.product_count,
        syncedAt: row.synced_at ? new Date(row.synced_at) : undefined,
      },
      connected: Boolean(row && !row.disconnected_at),
      permissions: {
        read: row?.can_read ?? true,
        questions: row?.can_answer ?? true,
        publish: row?.can_publish ?? true,
      },
    };
  });
}

async function readSettings(db: Database): Promise<ShopSettings> {
  type Row = {
    tone: Tone; bilingual: boolean; auto_draft: boolean; warn_when_unsure: boolean;
    notify_queue: boolean; notify_alerts: boolean; summary_mail: boolean;
  };
  const [row] = rowsOf<Row>(
    await db
      .from("shop_settings")
      .select("tone, bilingual, auto_draft, warn_when_unsure, notify_queue, notify_alerts, summary_mail")
      .limit(1),
  );
  return {
    tone: row?.tone ?? "formal",
    bilingual: row?.bilingual ?? false,
    autoDraft: row?.auto_draft ?? true,
    warnWhenUnsure: row?.warn_when_unsure ?? true,
    notifyQueue: row?.notify_queue ?? true,
    notifyAlerts: row?.notify_alerts ?? true,
    summaryMail: row?.summary_mail ?? false,
  };
}

export async function readOrders(db: Database, limit: number): Promise<Order[]> {
  type Row = { number: string; customer_name: string; status: OrderStatus; total: number; ordered_at: string };
  const rows = rowsOf<Row>(
    await db
      .from("orders")
      .select("number, customer_name, status, total, ordered_at")
      .order("ordered_at", { ascending: false })
      .limit(limit),
  );
  return rows.map(({ customer_name, ordered_at, ...order }) => ({
    ...order,
    customer: customer_name,
    orderedAt: new Date(ordered_at),
  }));
}

/** Addresses of photos, by path. The site keeps them for a while, see photoUrls.ts. */
export type PhotoUrls = (db: Database, paths: readonly string[]) => Promise<ReadonlyMap<string, string>>;

/** The bucket is private: every address works for an hour and only for its file. */
const newPhotoUrls: PhotoUrls = async (db, paths) => {
  const { data } = paths.length
    ? await db.storage.from("product-photos").createSignedUrls([...paths], 60 * 60)
    : { data: [] };
  return new Map(data?.flatMap(({ path, signedUrl }) => (path && signedUrl ? [[path, signedUrl] as const] : [])));
};

export async function readListings(db: Database, photoUrls = newPhotoUrls): Promise<Listing[]> {
  type Row = {
    id: string; title: string; kind: ProductKind; price: number | null; status: "live" | "draft";
    marketplaces: Marketplace[]; photo_path: string | null;
  };
  const rows = rowsOf<Row>(
    await db
      .from("products")
      .select("id, title, kind, price, status, marketplaces, photo_path")
      .order("created_at", { ascending: false })
      .limit(500),
  );
  const photos = await photoUrls(db, rows.flatMap(({ photo_path }) => photo_path ?? []));
  return rows.map(({ photo_path, price, ...listing }) => ({
    ...listing,
    price: price ?? undefined,
    photo: (photo_path && photos.get(photo_path)) || undefined,
  }));
}

/** Undefined when it does not exist or belongs to somebody else. */
export async function readListing(db: Database, id: string, photoUrls = newPhotoUrls): Promise<ListingDetails | undefined> {
  type Text = { title: string | null; description: string | null; price: number | null; marketplaces: Marketplace[] };
  type Row = Text & { id: string; title: string; kind: ProductKind; stock: number | null; status: "live" | "draft"; photo_path: string | null };
  type DraftRow = Text & { id: string; decision: "pending" | "approved" };
  const [products, drafts] = await Promise.all([
    db.from("products").select("id, title, description, kind, price, stock, status, marketplaces, photo_path").eq("id", id),
    db
      .from("drafts")
      .select("id, title, description, price, marketplaces, decision")
      .eq("product_id", id)
      .eq("type", "listing")
      .in("decision", ["pending", "approved"])
      .is("sent_at", null)
      .order("created_at", { ascending: false })
      .limit(1),
  ]);
  const [row] = rowsOf<Row>(products);
  const [draft] = rowsOf<DraftRow>(drafts);
  if (!row) return undefined;
  const photo = row.photo_path ? (await photoUrls(db, [row.photo_path])).get(row.photo_path) : undefined;
  const text: Text = draft ?? row;
  return {
    id: row.id,
    kind: row.kind,
    stock: row.stock ?? undefined,
    photo,
    title: text.title ?? "",
    description: text.description ?? "",
    price: text.price ?? undefined,
    marketplaces: text.marketplaces,
    status: draft ? (draft.decision === "approved" ? "approved" : "waiting") : row.status,
    published: row.status === "live",
    draftId: draft?.id,
  };
}

type SalesRow = { day: string; channel: Channel; total: number };

async function readSales(db: Database, from: string, to: string) {
  return rowsOf<SalesRow>(await db.from("daily_sales").select("day, channel, total").gte("day", from).lte("day", to));
}

export async function readOverview(db: Database, now: Date, summaries: Promise<SummaryRow[]>): Promise<Overview> {
  type Row = {
    id: string; product_name: string; amount: number; product: { kind: ProductKind } | null;
    order: { channel: Channel; ordered_at: string };
  };
  const today = dayKey(now);
  const weekStart = dayKey(new Date(now.getTime() - 6 * day));
  const lastWeekStart = dayKey(new Date(now.getTime() - 13 * day));
  const monthStart = `${today.slice(0, 7)}-01`;

  const [sales, items, weeks] = await Promise.all([
    readSales(db, monthStart < lastWeekStart ? monthStart : lastWeekStart, today),
    db
      .from("order_items")
      .select("id, product_name, amount, product:products(kind), order:orders!inner(channel, ordered_at)")
      .neq("order.status", "cancelled")
      .order("order(ordered_at)", { ascending: false })
      .limit(5),
    summaries,
  ]);
  const sum = (from: string, to = "9999") => {
    const inside = sales.filter((row) => row.day >= from && row.day < to);
    const of = (channel: Channel) =>
      inside.filter((row) => row.channel === channel).reduce((total, row) => total + row.total, 0);
    return { web: of("web"), marketplace: of("marketplace") };
  };
  const latest = weeks[0];
  const current = latest && latest.last_day >= weekStart ? latest : undefined;

  return {
    agent: {
      listings: current?.listings_done ?? 0,
      answers: current?.answers_done ?? 0,
      alerts: current?.alerts_done ?? 0,
    },
    sales: { week: sum(weekStart), lastWeek: sum(lastWeekStart, weekStart), month: sum(monthStart) },
    recentSales: rowsOf<Row>(items).map(({ id, product_name, amount, product, order }): Sale => ({
      id,
      product: product_name,
      kind: product?.kind ?? "other",
      channel: order.channel,
      soldAt: new Date(order.ordered_at),
      amount,
    })),
  };
}

export type SummaryRow = {
  id: string; first_day: string; last_day: string; total: number; order_count: number; listings_done: number;
  answers_done: number; alerts_done: number; note: string; points: WeeklySummary["points"]; requested: string[];
};
export async function readSummaries(db: Database) {
  return rowsOf<SummaryRow>(
    await db
      .from("weekly_summaries")
      .select("id, first_day, last_day, total, order_count, listings_done, answers_done, alerts_done, note, points, requested")
      .order("first_day", { ascending: false })
      .limit(8),
  );
}

/** Undefined until the first week is written. */
export async function readSummary(db: Database, summaries: readonly SummaryRow[]): Promise<WeeklySummary | undefined> {
  const [latest, ...past] = summaries;
  if (!latest) return undefined;
  const sales = await readSales(db, latest.first_day, latest.last_day);
  const sum = (rows: readonly SalesRow[]) => rows.reduce((total, row) => total + row.total, 0);
  const change = (value: number, before?: number) => (before ? Math.round((value / before - 1) * 100) : undefined);
  const jobs = (row: SummaryRow) => row.listings_done + row.answers_done + row.alerts_done;
  const span = (row: SummaryRow) => ({ from: noonOf(row.first_day), to: noonOf(row.last_day) });

  return {
    ...span(latest),
    id: latest.id,
    total: latest.total,
    orders: latest.order_count,
    agent: { listings: latest.listings_done, answers: latest.answers_done, alerts: latest.alerts_done },
    totalChange: change(latest.total, past[0]?.total),
    ordersChange: change(latest.order_count, past[0]?.order_count),
    days: lastSevenDays(noonOf(latest.last_day)).map((date) => ({
      date,
      total: sum(sales.filter((row) => row.day === dayKey(date))),
    })),
    channels: {
      web: sum(sales.filter(({ channel }) => channel === "web")),
      marketplace: sum(sales.filter(({ channel }) => channel === "marketplace")),
    },
    points: latest.points,
    requested: latest.requested,
    past: past.map((row) => ({ ...span(row), note: row.note, total: row.total, orders: row.order_count, jobs: jobs(row) })),
  };
}

export async function readUsage(db: Database, { plan, billing, sample, today }: ShopNow): Promise<Usage> {
  type Row = {
    month: string; listings_used: number; listings_approved: number; answers_used: number; answers_sent: number;
    alerts: number; summaries: number;
  };
  const [latest] = rowsOf<Row>(
    await db
      .from("monthly_usage")
      .select("month, listings_used, listings_approved, answers_used, answers_sent, alerts, summaries")
      .order("month", { ascending: false })
      .limit(1),
  );
  // A new month starts at zero, before its first row exists.
  const row = sample || latest?.month.slice(0, 7) === dayKey(today).slice(0, 7) ? latest : undefined;
  return {
    plan,
    billing,
    listings: { used: row?.listings_used ?? 0, approved: row?.listings_approved ?? 0 },
    answers: { used: row?.answers_used ?? 0, sent: row?.answers_sent ?? 0 },
    alerts: row?.alerts ?? 0,
    summaries: row?.summaries ?? 0,
  };
}

type ChatRow = { id: string; title: string; created_at: string };
type MessageRow = {
  id: number; sender: ChatMessage["from"]; body: string;
  ranking: { rows: NonNullable<ChatMessage["ranking"]>; after?: string; period?: string } | null;
  by_model: boolean;
};
const messageColumns = "id, sender, body, ranking, by_model";

const messageOf = ({ id, sender, body, ranking, by_model }: MessageRow): ChatMessage => ({
  id: String(id),
  from: sender,
  text: body,
  ranking: ranking?.rows,
  after: ranking?.after,
  period: ranking?.period,
  byModel: by_model,
});

const chatOf = (
  { id, title, created_at }: ChatRow,
  messages: readonly ChatMessage[],
  { now, today }: Pick<ShopNow, "now" | "today">,
): Chat => ({
  id,
  title,
  // Own chats in a sample shop are newer than its figures.
  today: [dayKey(now), dayKey(today)].includes(dayKey(new Date(created_at))),
  messages,
});

const readMessages = async (db: Database, chatId: string) =>
  rowsOf<MessageRow>(await db.from("chat_messages").select(messageColumns).eq("chat_id", chatId).order("id")).map(messageOf);

/**
 * The newest fifty, for the site. Only the first one brings its messages: a stored
 * chat always has some, so an empty list means "not loaded", see `loadChat`.
 */
export async function readChats(db: Database, shop: ShopNow): Promise<Chat[]> {
  const rows = rowsOf<ChatRow>(
    await db.from("chats").select("id, title, created_at").order("created_at", { ascending: false }).limit(50),
  );
  const first = rows.length ? await readMessages(db, rows[0].id) : [];
  return rows.map((row, index) => chatOf(row, index ? [] : first, shop));
}

/** Null when it does not exist or belongs to somebody else. */
export async function readChat(db: Database, id: string, shop: Promise<ShopNow>): Promise<Chat | null> {
  const [days, chats, messages] = await Promise.all([
    shop,
    db.from("chats").select("id, title, created_at").eq("id", id),
    readMessages(db, id),
  ]);
  const [row] = rowsOf<ChatRow>(chats);
  return row ? chatOf(row, messages, days) : null;
}

/** The newest fifty with all their messages, for the phone app. */
export async function readWholeChats(db: Database, shop: ShopNow): Promise<Chat[]> {
  const rows = rowsOf<ChatRow & { messages: MessageRow[] }>(
    await db
      .from("chats")
      .select(`id, title, created_at, messages:chat_messages(${messageColumns})`)
      .order("created_at", { ascending: false })
      .order("id", { referencedTable: "chat_messages" })
      .limit(50),
  );
  return rows.map((row) => chatOf(row, row.messages.map(messageOf), shop));
}
