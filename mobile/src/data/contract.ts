import type {
  Chat, ChatResult, Draft, Listing, ListingDetails, ListingRefusal, ListingSaved, ListingValues, Marketplace, Order, Overview,
  Permission, ShopSettings, ShopState, Tone, Usage, WeeklySummary, WriteResult,
} from "@/lib/panel/types";

/** Everything the screens may ask for. `supabase.ts` is the real one, `mock.ts` the shop of the design. */

export type Seller = {
  fullName: string;
  /** Empty when the person gave no name. */
  firstName: string;
  name: string;
  email: string;
  storeName: string;
};

export type Shop = {
  plan: Usage["plan"];
  billing: Usage["billing"];
  /** The figures are the sample ones. */
  sample: boolean;
  now: Date;
  today: Date;
};

/** `message` is Turkish and ready to be shown. `field` says under which input. */
export type AuthOutcome =
  | { ok: true; signedIn: boolean }
  | { ok: false; message: string; field?: "email" | "password" | "code" | "fullName" | "storeName" };

export type AuthApi = {
  /** Undefined while nobody is signed in. Never rejects. */
  hasSession(): Promise<boolean>;
  /** Called with false when the session ends for any reason. Returns the way to stop listening. */
  onChange(listener: (signedIn: boolean) => void): () => void;
  /** Without `remember` the session ends when the app is closed. */
  signIn(input: { email: string; password: string; remember: boolean }): Promise<AuthOutcome>;
  signUp(input: { fullName: string; storeName: string; email: string; password: string }): Promise<AuthOutcome>;
  sendCode(email: string): Promise<AuthOutcome>;
  signInWithCode(input: { email: string; code: string; remember: boolean }): Promise<AuthOutcome>;
  sendPasswordReset(email: string): Promise<AuthOutcome>;
  signOut(): Promise<void>;
};

/** Reads reject when the network or the database fails. Writes never reject: false means nothing was saved. */
export type Api = {
  auth: AuthApi;

  seller(): Promise<Seller>;
  shop(): Promise<Shop>;
  shopState(): Promise<ShopState>;
  overview(): Promise<Overview>;
  usage(): Promise<Usage>;
  orders(limit: number): Promise<Order[]>;
  listings(): Promise<Listing[]>;
  listing(id: string): Promise<ListingDetails | undefined>;
  /** Undefined until the first week is written. */
  summary(): Promise<WeeklySummary | undefined>;
  chats(): Promise<Chat[]>;

  decideDrafts(ids: readonly string[], decision: Draft["decision"], tone: Tone): Promise<boolean>;
  editDraft(draft: Draft): Promise<boolean>;
  setAlertStatus(id: string, status: "open" | "handled" | "dismissed"): Promise<boolean>;
  setPermission(marketplace: Marketplace, permission: Permission, allowed: boolean): Promise<boolean>;
  setConnected(marketplace: Marketplace, connected: boolean): Promise<boolean>;
  requestPoints(summaryId: string, points: readonly string[]): Promise<boolean>;
  saveSettings(settings: ShopSettings, profile: { fullName: string; storeName: string }): Promise<boolean>;
  saveListing(id: string, values: ListingValues, submit: boolean): Promise<{ saved: ListingSaved } | { refused: ListingRefusal }>;
  removeListing(id: string): Promise<"removed" | ListingRefusal>;
  /** Stores the photo as a draft without text and answers with the id of the product. */
  addPhoto(photo: Blob): Promise<string | undefined>;
  /** The two below run on the web site, which holds the key of the model. */
  writeListing(productId: string): Promise<WriteResult | "offline">;
  askAgent(chatId: string | null, text: string): Promise<ChatResult | { refused: "offline" }>;
  deleteChat(id: string): Promise<boolean>;
};
