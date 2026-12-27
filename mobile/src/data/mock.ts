import type { Api, AuthOutcome, Seller, Shop } from "./contract";
import type {
  Alert, Chat, ChatMessage, Channel, Draft, ListingDetails, ListingDraft, ListingStatus, Listing, Marketplace,
  Order, Overview, Permission, Period, ProductKind, Sale, ShopSettings, ShopState, StoreConnection, Tone, Usage,
  WeeklySummary, WriteResult,
} from "@/lib/panel/types";

/* The demo shop of the design, held in memory. It runs only on the development
   server with `?demo`. Every read returns copies, every write changes the memory
   and resolves after about 50 ms. The figures are the design's: 18 Aralık 2026,
   09:30 in Istanbul. */

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const NOW = Date.parse("2026-12-19T09:30:00+03:00");
const ago = (ms: number) => new Date(NOW - ms);
const dayAt = (date: string) => new Date(`${date}T12:00:00+03:00`);

type Product = {
  id: string;
  kind: ProductKind;
  title: string;
  description: string;
  price?: number;
  stock?: number;
  status: ListingStatus;
  marketplaces: Marketplace[];
  photo?: string;
  published: boolean;
};

let counter = 100;
const nextId = (prefix: string) => `${prefix}${++counter}`;
const copy = <Value>(value: Value): Value => structuredClone(value);
const wait = () => new Promise<void>((done) => setTimeout(done, 50));
const listeners = new Set<(signedIn: boolean) => void>();

const db = {
  signedIn: !location.search.includes("cikis"),
  seller: { fullName: "Ece Kaya", storeName: "Ece’nin Atölyesi" },
  settings: {
    tone: "formal",
    bilingual: false,
    autoDraft: true,
    warnWhenUnsure: true,
    notifyQueue: true,
    notifyAlerts: true,
    summaryMail: false,
  } as ShopSettings,
  stores: [
    {
      marketplace: "trendyol",
      account: { name: "Ece’nin Atölyesi", products: 42, syncedAt: ago(5 * MINUTE) },
      connected: true,
      permissions: { read: true, questions: true, publish: true },
    },
    {
      marketplace: "hepsiburada",
      account: { name: "Ece’nin Atölyesi", products: 18, syncedAt: ago(12 * MINUTE) },
      connected: true,
      permissions: { read: true, questions: true, publish: true },
    },
    {
      marketplace: "etsy",
      connected: false,
      permissions: { read: false, questions: false, publish: false },
    },
  ] as StoreConnection[],
  products: [
    { id: "p1", kind: "board", title: "Ahşap servis tahtası", description: "Tek parça ahşap servis tahtası.", price: 720, stock: 31, status: "waiting", marketplaces: ["trendyol", "hepsiburada"], published: false },
    { id: "p2", kind: "soap", title: "Lavanta sabunu", description: "Zeytinyağı ve lavanta ile elde yapılmış sabun.", price: 185, stock: 64, status: "waiting", marketplaces: ["trendyol", "hepsiburada"], published: false },
    { id: "p3", kind: "cloth", title: "Keten masa örtüsü", description: "Yüzde 100 keten masa örtüsü.", price: 1120, stock: 54, status: "waiting", marketplaces: ["trendyol", "hepsiburada"], published: false },
    { id: "p4", kind: "cup", title: "El Yapımı Seramik Kupa Seti, 2’li, 350 ml, Mat Yeşil", description: "Her biri 350 ml, mat yeşil sırlı el yapımı kupa. Bulaşık makinesinde yıkanabilir.", price: 640, stock: 6, status: "live", marketplaces: ["trendyol", "hepsiburada"], published: true },
    { id: "p5", kind: "candle", title: "Mum Seti, 3’lü, Lavanta · Vanilya · Sedir", description: "Lavanta, vanilya ve sedir kokulu üç mum.", price: 360, stock: 12, status: "live", marketplaces: ["trendyol", "hepsiburada"], published: true },
    { id: "p6", kind: "plate", title: "Seramik Tatlı Tabağı, 2’li, 18 cm", description: "18 cm, 2’li seramik tatlı tabağı.", price: 450, stock: 22, status: "live", marketplaces: ["trendyol", "hepsiburada"], published: true },
    { id: "p7", kind: "jar", title: "Doğal Bal Mumu, Kavanozda, 200 g", description: "Doğal bal mumu, 200 g kavanozda.", price: 240, stock: 9, status: "live", marketplaces: ["trendyol"], published: true },
    { id: "p8", kind: "basket", title: "Hasır Örgü Sepet, Orta Boy", description: "", status: "draft", marketplaces: [], published: false },
    { id: "p9", kind: "cloth", title: "Keten Peçete, 4’lü, Toprak Rengi", description: "", status: "draft", marketplaces: [], published: false },
  ] as Product[],
  drafts: [
    {
      id: "a1", type: "answer", receivedAt: ago(8 * MINUTE), decision: "pending", sent: false, customer: "Burak Demir", marketplace: "trendyol",
      question: "Toptan alımda indirim yapıyor musunuz? 20 adet mum seti almayı düşünüyorum.",
      product: { name: "Mum seti (3’lü)", stock: 12 },
      answers: {
        formal: "Merhaba Burak Bey, 10 adet ve üzeri siparişlerde size özel teklif hazırlayabiliriz. Düşündüğünüz adedi iletirseniz en kısa sürede dönüş yapacağız.",
        friendly: "Merhaba Burak, 10 adet ve üzeri siparişlerde sana özel teklif hazırlayabiliriz. Düşündüğün adedi yaz, hemen dönelim.",
      },
      warning: "Ajan emin değil: toptan indirim oranı ürün bilgilerinde yok. Ayrıca 20 adet istenmiş ama stokta 12 adet var. Göndermeden önce kontrol et.",
    },
    {
      id: "a2", type: "answer", receivedAt: ago(14 * MINUTE), decision: "pending", sent: false, customer: "Selin Koç", marketplace: "trendyol",
      question: "Kupa bulaşık makinesinde yıkanabilir mi?",
      product: { name: "Seramik kupa seti", stock: 6 },
      answers: {
        formal: "Merhaba Selin Hanım, kupamız bulaşık makinesinde yıkanabilir. İyi günler dileriz.",
        friendly: "Merhaba Selin, evet, kupamızı bulaşık makinesinde yıkayabilirsin. İyi günlerde kullan!",
      },
    },
    {
      id: "a3", type: "answer", receivedAt: ago(32 * MINUTE), decision: "pending", sent: false, customer: "Ayşe Yıldız", marketplace: "hepsiburada",
      question: "Merhaba, siparişim ne zaman kargoya verilir?",
      answers: {
        formal: "Merhaba Ayşe Hanım, siparişleriniz 1-2 iş günü içinde kargoya verilir. Takip numarasını size iletiriz.",
        friendly: "Merhaba Ayşe, siparişin 1-2 iş günü içinde kargoya verilir. Takip numarasını sana iletiriz.",
      },
    },
    {
      id: "a4", type: "answer", receivedAt: ago(70 * MINUTE), decision: "pending", sent: false, customer: "Zeynep Arslan", marketplace: "etsy",
      question: "Mum setindeki kokular neler?",
      product: { name: "Mum seti (3’lü)", stock: 12 },
      answers: {
        formal: "Merhaba Zeynep Hanım, setimizde lavanta, vanilya ve sedir kokulu birer mum bulunur.",
        friendly: "Merhaba Zeynep, sette lavanta, vanilya ve sedir kokulu birer mum var.",
      },
    },
    {
      id: "a5", type: "answer", receivedAt: ago(120 * MINUTE), decision: "pending", sent: false, customer: "Can Öztürk", marketplace: "etsy",
      question: "Kupa kaç ml?",
      product: { name: "Seramik kupa seti", stock: 6 },
      answers: {
        formal: "Merhaba Can Bey, kupalarımızın her biri 350 ml’dir.",
        friendly: "Merhaba Can, kupaların her biri 350 ml.",
      },
    },
    {
      id: "a6", type: "answer", receivedAt: ago(30 * HOUR), decidedAt: ago(29 * HOUR), approvedTone: "formal", decision: "approved", sent: true, customer: "Mert Aydın", marketplace: "trendyol",
      question: "Tabaklar mikrodalgaya girer mi?",
      product: { name: "Seramik tatlı tabağı", stock: 22 },
      answers: {
        formal: "Merhaba Mert Bey, tabaklarımız mikrodalgada kullanılabilir. İyi günler dileriz.",
        friendly: "Merhaba Mert, tabaklarımız mikrodalgada kullanılabilir.",
      },
    },
    {
      id: "a7", type: "answer", receivedAt: ago(50 * HOUR), decidedAt: ago(49 * HOUR), approvedTone: "formal", decision: "approved", sent: true, customer: "Elif Şahin", marketplace: "hepsiburada",
      question: "Hediye paketi yapıyor musunuz?",
      answers: {
        formal: "Merhaba Elif Hanım, sipariş notuna yazarsanız ürününüzü hediye paketiyle göndeririz.",
        friendly: "Merhaba Elif, sipariş notuna yazarsan ürününü hediye paketiyle gönderelim.",
      },
    },
    {
      id: "l1", type: "listing", productId: "p1", receivedAt: ago(25 * MINUTE), decision: "pending", sent: false,
      title: "Ceviz Servis Tahtası, El Yapımı, 40 cm", kind: "board", price: 720, marketplaces: ["trendyol", "hepsiburada"],
      description: "Tek parça ceviz ağacından elde yapıldı. Boyu 40 cm. Peynir, meyve ve kahvaltı servisi için uygun. Elde yıka, kuru bezle sil.",
    },
    {
      id: "l2", type: "listing", productId: "p2", receivedAt: ago(60 * MINUTE), decision: "pending", sent: false,
      title: "Lavanta Sabunu, Doğal Zeytinyağlı, 120 g", kind: "soap", price: 185, marketplaces: ["trendyol", "hepsiburada"],
      description: "Zeytinyağı ve lavanta ile elde yapıldı. 120 g. Günlük el ve vücut temizliği için uygun.",
      warning: "Ajan emin değil: içerik listesi fotoğraftan okunmuyor. Onaylamadan önce içindekileri kontrol et.",
    },
    {
      id: "l3", type: "listing", productId: "p3", receivedAt: ago(110 * MINUTE), decision: "pending", sent: false,
      title: "Keten Masa Örtüsü, 140×180 cm, Doğal Bej", kind: "cloth", price: 1120, marketplaces: ["trendyol", "hepsiburada"],
      description: "Yüzde 100 keten, doğal bej. 140×180 cm, dört ile altı kişilik masalara uygun. 30 derecede yıkanır.",
    },
  ] as Draft[],
  alerts: [
    { id: "al1", kind: "stock", title: "Seramik kupa stoğu 6 adede düştü", raisedAt: ago(2 * HOUR), fresh: true, status: "open", facts: ["Stok: 6 adet", "Günde ortalama 6 satış", "Tahmini bitiş: 1 gün"], suggestion: "Bu hafta en çok satan ürünün. 30 adet yeni üretim planla; stok bitmeden ilanı durdurmana gerek yok.", action: "Hatırlatıcı kur" },
    { id: "al2", kind: "stock", title: "Mum seti 6 gün içinde tükenecek", raisedAt: ago(3 * HOUR), fresh: true, status: "open", facts: ["Stok: 12 adet", "Günde ortalama 2 satış", "Tahmini bitiş: 6 gün"], suggestion: "Stok 3 adedin altına inince ilanı “son ürünler” olarak işaretleyebilirim. Böylece olmayan ürünü satmazsın.", action: "Otomatik işaretlemeyi aç" },
    { id: "al3", kind: "price", title: "Keten masa örtüsü benzerlerinden %18 pahalı", raisedAt: ago(25 * HOUR), fresh: false, status: "open", facts: ["Senin fiyatın: ₺ 1.120", "Benzer ilanlar: ~₺ 950", "Görüntülenme: 640"], suggestion: "İlgi yüksek ama satış ona göre az. Fiyatı ₺ 990’a çekebilir ya da açıklamada %100 keten olduğunu öne çıkarabilirsin.", action: "Fiyat taslağı hazırla" },
    { id: "al4", kind: "price", title: "Lavanta sabunu benzerlerinden %21 ucuz", raisedAt: ago(26 * HOUR), fresh: false, status: "open", facts: ["Senin fiyatın: ₺ 185", "Benzer ilanlar: ~₺ 235", "Haftalık satış: 14"], suggestion: "Satışlar düzenli. Fiyatı ₺ 215’e çıkarmak satış adedini fazla düşürmeden kazancını artırabilir.", action: "Fiyat taslağı hazırla" },
    { id: "al5", kind: "idle", title: "Doğal bal mumu uzun süredir az satılıyor", raisedAt: ago(48 * HOUR), fresh: false, status: "open", facts: ["Stok: 9 adet", "Son 30 günde 2 satış", "Görüntülenme: 85"], suggestion: "Görüntülenme düşük. Başlığa “hediye” kelimesini ekleyip hafta sonu kampanyasına almanı öneririm.", action: "Başlık taslağı hazırla" },
  ] as Alert[],
  orders: [
    { number: "VN-20481", customer: "Mert Aydın", orderedAt: ago(24 * HOUR), status: "delivered", total: 1980 },
    { number: "VN-20477", customer: "Selin Koç", orderedAt: ago(25 * HOUR), status: "preparing", total: 880 },
    { number: "VN-20469", customer: "Burak Demir", orderedAt: ago(48 * HOUR), status: "cancelled", total: 1240 },
    { number: "VN-20462", customer: "Zeynep Arslan", orderedAt: ago(49 * HOUR), status: "delivered", total: 2315 },
    { number: "VN-20458", customer: "Ayşe Yıldız", orderedAt: ago(72 * HOUR), status: "shipped", total: 720 },
    { number: "VN-20451", customer: "Can Öztürk", orderedAt: ago(73 * HOUR), status: "delivered", total: 640 },
    { number: "VN-20447", customer: "Elif Şahin", orderedAt: ago(96 * HOUR), status: "delivered", total: 1120 },
    { number: "VN-20440", customer: "Deniz Yalçın", orderedAt: ago(97 * HOUR), status: "shipped", total: 545 },
  ] as Order[],
  chats: [
    {
      id: "c1", title: "Bu haftanın en çok satanları", today: true,
      messages: [
        { id: "m1", from: "agent", text: "Merhaba! Satış, stok, kargo ya da kampanyalarınla ilgili ne öğrenmek istersin?" },
        { id: "m2", from: "seller", text: "Bu hafta en çok satan ürünlerim hangileri?" },
        {
          id: "m3", from: "agent", text: "En çok satan üç ürünün web mağaza ve pazaryerinde toplam 75 adet sattı:",
          ranking: [
            { name: "Seramik kupa seti", stock: 6, sold: 42, amount: 26880, low: true },
            { name: "Keten masa örtüsü", stock: 54, sold: 18, amount: 20160 },
            { name: "Ahşap servis tahtası", stock: 31, sold: 15, amount: 10800 },
          ],
          after: "Seramik kupa setinin stoğu 6 adede düştü; bu hızla 1 gün içinde tükenebilir. Yeni stok planlamanı öneririm.",
          period: "15–21 Aralık",
        },
      ],
    },
  ] as Chat[],
  usage: {
    plan: "starter", billing: "monthly", listings: { used: 36, approved: 31 }, answers: { used: 120, sent: 114 }, alerts: 9, summaries: 3,
  } as Usage,
  summary: {
    id: "s1",
    from: dayAt("2026-12-15"),
    to: dayAt("2026-12-21"),
    total: 96480,
    orders: 214,
    agent: { listings: 12, answers: 34, alerts: 2 },
    totalChange: 12,
    ordersChange: 8,
    channels: { web: 60780, marketplace: 35700 },
    days: [11200, 12800, 10400, 14100, 13600, 19900, 14480].map((total, index) => ({ date: dayAt(`2026-12-${15 + index}`), total })),
    points: [
      { id: "p1", text: "Seramik kupa seti bu haftanın en çok satan ürünü oldu: 42 adet.", advice: "Stok 6 adede düştü. Bu hızla 1 gün içinde biter; 30 adet ekle.", action: "Stok ekle" },
      { id: "p2", text: "Keten masa örtüsü 640 kez görüntülendi, 18 adet satıldı.", advice: "İlgi satıştan yüksek. Fotoğrafları ve başlığı yenile.", action: "İlanı yenile" },
      { id: "p3", text: "Web mağaza satışların %63’ünü getirdi, pazaryeri %37’sini.", advice: "Web mağazadaki kampanyanı pazaryeri ilanlarında da dene.", action: "Kampanyayı kopyala" },
      { id: "p4", text: "Müşteri sorularının yarısı kargo süresiyle ilgiliydi.", advice: "İlan açıklamalarına “1-2 iş gününde kargoda” bilgisini ekle.", action: "Açıklamalara ekle" },
      { id: "p5", text: "Cumartesi haftanın en yüksek satış günü oldu.", advice: "Yeni ürünlerini cuma akşamı yayınla, hafta sonu görünür olsun.", action: "Hatırlatıcı kur" },
    ],
    requested: [],
    past: [
      { from: dayAt("2026-12-08"), to: dayAt("2026-12-14"), note: "Satış %4 arttı · ajan 41 iş tamamladı", total: 86140, orders: 198, jobs: 41 },
      { from: dayAt("2026-12-01"), to: dayAt("2026-12-07"), note: "Satış %2 düştü · 2 stok uyarısı", total: 82830, orders: 189, jobs: 38 },
      { from: dayAt("2026-11-24"), to: dayAt("2026-11-30"), note: "Ajan 36 iş tamamladı", total: 84520, orders: 193, jobs: 36 },
    ],
  } as WeeklySummary,
};

const seller = (): Seller => ({
  fullName: db.seller.fullName,
  firstName: db.seller.fullName.split(" ")[0] ?? "",
  name: db.seller.fullName,
  email: "ece@example.com",
  storeName: db.seller.storeName,
});

const pendingListing = (productId: string) =>
  db.drafts.find((draft): draft is ListingDraft => draft.type === "listing" && draft.productId === productId && draft.decision === "pending");

const productOf = (id: string) => db.products.find((product) => product.id === id);

function detailsOf(product: Product): ListingDetails {
  const waiting = pendingListing(product.id);
  return {
    id: product.id,
    title: waiting?.title ?? product.title,
    kind: product.kind,
    price: waiting ? waiting.price : product.price,
    status: product.status,
    marketplaces: waiting ? [...waiting.marketplaces] : [...product.marketplaces],
    description: waiting?.description ?? product.description,
    stock: product.stock,
    published: product.published,
    draftId: waiting?.id,
  };
}

/** `?demo&bos` is the shop of somebody who has just signed up. */
const empty = new URLSearchParams(location.search).has("bos");
if (empty) {
  Object.assign(db, { products: [], drafts: [], alerts: [], orders: [], chats: [] });
  db.stores = db.stores.map(({ marketplace }) => ({
    marketplace, connected: false, permissions: { read: true, questions: true, publish: true },
  }));
  db.usage = { plan: "free", billing: "monthly", listings: { used: 0, approved: 0 }, answers: { used: 0, sent: 0 }, alerts: 0, summaries: 0 };
}

const sales: Overview["sales"] = {
  week: { web: 60780, marketplace: 35700 },
  lastWeek: { web: 52400, marketplace: 33740 },
  month: { web: 118000, marketplace: 69000 },
} satisfies Record<Period, Record<Channel, number>>;

const recentSales: Sale[] = [
  { id: "s-1", product: "Mum Seti, 3’lü, Lavanta · Vanilya · Sedir", kind: "candle", channel: "web", soldAt: ago(24 * HOUR), amount: 1080 },
  { id: "s-2", product: "Seramik kupa seti", kind: "cup", channel: "marketplace", soldAt: ago(25 * HOUR), amount: 640 },
  { id: "s-3", product: "Keten masa örtüsü", kind: "cloth", channel: "web", soldAt: ago(49 * HOUR), amount: 1120 },
];

const CANNED_ANSWER =
  "Bu demo mağazada gerçek satış verisine bakamıyorum. Bu hafta en çok satan ürünlerini Özet ekranında görebilirsin.";

const shopOf = (): Shop => ({ plan: db.usage.plan, billing: "monthly", sample: !empty, now: ago(0), today: ago(0) });

function setSignedIn(value: boolean) {
  db.signedIn = value;
  for (const listener of listeners) listener(value);
}

const signedIn = (): AuthOutcome => {
  setSignedIn(true);
  return { ok: true, signedIn: true };
};

export const mock: Api = {
  auth: {
    async hasSession() {
      await wait();
      return db.signedIn;
    },
    onChange(listener) {
      listeners.add(listener);
      return () => void listeners.delete(listener);
    },
    async signIn() {
      await wait();
      return signedIn();
    },
    async signUp(input) {
      await wait();
      db.seller = { fullName: input.fullName, storeName: input.storeName };
      return signedIn();
    },
    async sendCode() {
      await wait();
      return { ok: true, signedIn: false };
    },
    async signInWithCode() {
      await wait();
      return signedIn();
    },
    async sendPasswordReset() {
      await wait();
      return { ok: true, signedIn: false };
    },
    async signOut() {
      await wait();
      setSignedIn(false);
    },
  },

  async seller() {
    await wait();
    return seller();
  },
  async shop() {
    await wait();
    return shopOf();
  },
  async shopState(): Promise<ShopState> {
    await wait();
    const drafts = db.drafts
      .filter((draft) => draft.decision !== "rejected")
      .sort((a, b) => b.receivedAt.getTime() - a.receivedAt.getTime());
    return copy({
      now: ago(0),
      today: ago(0),
      drafts,
      alerts: db.alerts,
      stores: db.stores,
      settings: db.settings,
    });
  },
  async overview(): Promise<Overview> {
    await wait();
    const none = { web: 0, marketplace: 0 };
    if (empty) return { agent: { listings: 0, answers: 0, alerts: 0 }, sales: { week: none, lastWeek: none, month: none }, recentSales: [] };
    return copy({ agent: db.summary.agent, sales, recentSales });
  },
  async usage(): Promise<Usage> {
    await wait();
    return copy(db.usage);
  },
  async orders(limit) {
    await wait();
    return copy([...db.orders].sort((a, b) => b.orderedAt.getTime() - a.orderedAt.getTime()).slice(0, limit));
  },
  async listings(): Promise<Listing[]> {
    await wait();
    return copy(db.products.map(({ id, kind, status, marketplaces, price, photo }) => ({
      id,
      title: detailsOf(db.products.find((product) => product.id === id)!).title,
      kind,
      price,
      status,
      marketplaces,
      photo,
    })));
  },
  async listing(id) {
    await wait();
    const product = productOf(id);
    return product ? copy(detailsOf(product)) : undefined;
  },
  async summary() {
    await wait();
    return empty ? undefined : copy(db.summary);
  },
  async chats() {
    await wait();
    return copy(db.chats);
  },

  async decideDrafts(ids, decision, tone: Tone) {
    await wait();
    let changed = false;
    for (const draft of db.drafts) {
      if (!ids.includes(draft.id) || draft.sent || draft.decision === decision) continue;
      changed = true;
      draft.decision = decision;
      draft.decidedAt = ago(0);
      if (decision === "approved") {
        draft.approvedTone = tone;
        if (draft.type === "listing") {
          const product = productOf(draft.productId);
          if (product) product.status = "approved";
          db.usage.listings.approved += 1;
        }
      } else if (draft.type === "listing") {
        const product = productOf(draft.productId);
        if (product) product.status = decision === "pending" ? "waiting" : "draft";
      }
    }
    return changed;
  },
  async editDraft(draft: Draft) {
    await wait();
    const index = db.drafts.findIndex((other) => other.id === draft.id);
    if (index < 0) return false;
    db.drafts[index] = copy(draft);
    return true;
  },
  async setAlertStatus(id, status) {
    await wait();
    const alert = db.alerts.find((other) => other.id === id);
    if (!alert) return false;
    alert.status = status;
    alert.fresh = false;
    return true;
  },
  async setPermission(marketplace: Marketplace, permission: Permission, allowed) {
    await wait();
    const store = db.stores.find((other) => other.marketplace === marketplace);
    if (!store) return false;
    store.permissions[permission] = allowed;
    return true;
  },
  async setConnected(marketplace, connected) {
    await wait();
    const store = db.stores.find((other) => other.marketplace === marketplace);
    if (!store) return false;
    store.connected = connected;
    return true;
  },
  async requestPoints(summaryId, points) {
    await wait();
    if (db.summary.id !== summaryId) return false;
    db.summary.requested = [...points];
    return true;
  },
  async saveSettings(settings, profile) {
    await wait();
    db.settings = { ...settings };
    db.seller = { fullName: profile.fullName, storeName: profile.storeName };
    return true;
  },
  async saveListing(id, values, submit) {
    await wait();
    const product = productOf(id);
    if (!product) return { refused: "missing" };
    Object.assign(product, {
      title: values.title,
      kind: values.kind,
      price: values.price,
      stock: values.stock,
      marketplaces: [...values.marketplaces],
      description: values.description,
    });
    const waiting = pendingListing(id);
    if (waiting) {
      Object.assign(waiting, { title: values.title, kind: values.kind, price: values.price, marketplaces: [...values.marketplaces], description: values.description });
    } else if (submit) {
      db.drafts.push({
        id: nextId("l"), type: "listing", productId: id, receivedAt: ago(0), decision: "pending", sent: false,
        title: values.title, kind: values.kind, price: values.price, marketplaces: [...values.marketplaces], description: values.description,
      });
    }
    if (submit) product.status = "waiting";
    return { saved: product.status };
  },
  async removeListing(id) {
    await wait();
    if (!productOf(id)) return "missing";
    db.products = db.products.filter((product) => product.id !== id);
    db.drafts = db.drafts.filter((draft) => !(draft.type === "listing" && draft.productId === id));
    return "removed";
  },
  async addPhoto(photo) {
    await wait();
    const id = nextId("p");
    db.products.push({ id, kind: "other", title: "Yeni ürün", description: "", status: "draft", marketplaces: [], published: false, photo: URL.createObjectURL(photo) });
    return id;
  },
  async writeListing(productId): Promise<WriteResult | "offline"> {
    await wait();
    const product = productOf(productId);
    if (!product) return "missing";
    db.drafts.push({
      id: nextId("l"), type: "listing", productId, receivedAt: ago(0), decision: "pending", sent: false,
      title: product.title, kind: product.kind, price: product.price, marketplaces: ["trendyol", "hepsiburada"],
      description: product.description || "Ajan bu fotoğraftan bir açıklama yazdı. Göndermeden önce kontrol et.",
    });
    product.status = "waiting";
    db.usage.listings.used += 1;
    return "done";
  },
  async askAgent(chatId, text) {
    await wait();
    let chat = db.chats.find((other) => other.id === chatId);
    if (!chat) {
      chat = { id: nextId("c"), title: text.slice(0, 40), today: true, messages: [] };
      db.chats.unshift(chat);
    }
    const seller: ChatMessage = { id: nextId("m"), from: "seller", text };
    const agent: ChatMessage = { id: nextId("m"), from: "agent", text: CANNED_ANSWER };
    chat.messages = [...chat.messages, seller, agent];
    return { chat: chat.id };
  },
  async deleteChat(id) {
    await wait();
    const before = db.chats.length;
    db.chats = db.chats.filter((chat) => chat.id !== id);
    return db.chats.length < before;
  },
};
