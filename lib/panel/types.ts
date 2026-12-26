/** What the panel shows. The screens know these types, not where they come from. */

export type Channel = "web" | "marketplace";
export type Marketplace = "trendyol" | "hepsiburada" | "etsy";
export type OrderStatus = "delivered" | "shipped" | "preparing" | "cancelled";
export type ProductKind =
  | "cup" | "cloth" | "soap" | "board" | "candle" | "plate" | "jar" | "basket" | "other";
export type Period = "week" | "lastWeek" | "month";
export type Tone = "friendly" | "formal";

export type Order = {
  number: string;
  customer: string;
  orderedAt: Date;
  status: OrderStatus;
  total: number;
};

export type Sale = {
  id: string;
  product: string;
  kind: ProductKind;
  channel: Channel;
  soldAt: Date;
  amount: number;
};

export type Overview = {
  /** What the agent finished this week. */
  agent: { listings: number; answers: number; alerts: number };
  sales: Record<Period, Record<Channel, number>>;
  recentSales: readonly Sale[];
};

/** `approved` waits for the marketplace, `live` is on sale. */
export type ListingStatus = "live" | "approved" | "waiting" | "draft";
export type Listing = {
  id: string;
  title: string;
  kind: ProductKind;
  /** Undefined until the seller sets one. */
  price?: number;
  status: ListingStatus;
  marketplaces: readonly Marketplace[];
  /** Address of the photo. Without one the icon of the kind stands in. */
  photo?: string;
};

/** One listing with everything the seller may change. A waiting draft stands before the product. */
export type ListingDetails = Listing & {
  description: string;
  /** Undefined when nobody has counted. */
  stock?: number;
  /** The marketplace shows an earlier text, whatever waits here. */
  published: boolean;
  /** Draft in the queue. */
  draftId?: string;
};
export type ListingValues = Pick<ListingDetails, "title" | "description" | "kind" | "price" | "stock" | "marketplaces">;

/** Why a change to a listing was not made. */
export type ListingRefusal = "missing" | "running" | "failed";
/** Where the listing stands after it was saved. */
export type ListingSaved = ListingStatus;

/** How an attempt to write a listing from a photo ended. */
export type WriteResult =
  | "done" | "not_connected" | "missing" | "written" | "running" | "month" | "day" | "site_day" | "minute"
  | "provider_limit" | "large" | "no_product" | "failed";

type DraftBase = {
  id: string;
  receivedAt: Date;
  /** Why the agent is not sure. */
  warning?: string;
  decision: "pending" | "approved" | "rejected";
  /** Tone the seller read when approving an answer. */
  approvedTone?: Tone;
  decidedAt?: Date;
  /** Reached the marketplace. */
  sent: boolean;
};
export type AnswerDraft = DraftBase & {
  type: "answer";
  customer: string;
  marketplace: Marketplace;
  question: string;
  product?: { name: string; stock?: number };
  answers: Record<Tone, string>;
};
export type ListingDraft = DraftBase & {
  type: "listing";
  productId: string;
  title: string;
  description: string;
  kind: ProductKind;
  price?: number;
  marketplaces: readonly Marketplace[];
};
export type Draft = AnswerDraft | ListingDraft;

export type AlertKind = "stock" | "price" | "idle";
export type Alert = {
  id: string;
  kind: AlertKind;
  title: string;
  raisedAt: Date;
  fresh: boolean;
  facts: readonly string[];
  suggestion: string;
  action: string;
  status: "open" | "handled" | "dismissed";
};

export type WeeklySummary = {
  id: string;
  from: Date;
  to: Date;
  total: number;
  orders: number;
  agent: Overview["agent"];
  /** Change against the week before, in percent. Undefined without one. */
  totalChange?: number;
  ordersChange?: number;
  channels: Record<Channel, number>;
  days: readonly { date: Date; total: number }[];
  points: readonly { id: string; text: string; advice: string; action: string }[];
  /** Points the seller asked for. */
  requested: readonly string[];
  past: readonly { from: Date; to: Date; note: string; total: number; orders: number; jobs: number }[];
};

export type Permission = "read" | "questions" | "publish";
export type StoreConnection = {
  marketplace: Marketplace;
  /** Undefined when there has never been one. It stays after a cut. */
  account?: { name: string; products: number; syncedAt?: Date };
  connected: boolean;
  permissions: Record<Permission, boolean>;
};

export type Usage = {
  plan: "free" | "starter" | "pro";
  billing: "monthly" | "yearly";
  listings: { used: number; approved: number };
  answers: { used: number; sent: number };
  alerts: number;
  summaries: number;
};

export type ShopSettings = {
  tone: Tone;
  bilingual: boolean;
  autoDraft: boolean;
  warnWhenUnsure: boolean;
  notifyQueue: boolean;
  notifyAlerts: boolean;
  summaryMail: boolean;
};

export type ChatMessage = {
  id: string;
  from: "seller" | "agent";
  text: string;
  /** Best sellers under an answer. */
  ranking?: readonly { name: string; stock?: number; sold: number; amount: number; low?: boolean }[];
  after?: string;
  /** The days the best sellers belong to. */
  period?: string;
  /** Written by a model, not read from the tables. */
  byModel?: boolean;
};
export type ChatRefusal =
  | "not_connected" | "missing" | "chats" | "full" | "minute" | "running" | "day" | "site_day" | "busy" | "failed";
export type ChatResult = { chat: string } | { refused: ChatRefusal };
export type Chat = { id: string; title: string; today: boolean; messages: readonly ChatMessage[] };

/** What every page of the panel shares. */
export type ShopState = {
  /** The moment the figures belong to. */
  now: Date;
  today: Date;
  /** Waiting and approved ones, newest first. */
  drafts: readonly Draft[];
  alerts: readonly Alert[];
  stores: readonly StoreConnection[];
  settings: ShopSettings;
};
