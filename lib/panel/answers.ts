import type { createClient } from "@/lib/supabase/server";
import { dateRange, dayKey, lastSevenDays, longDate, money, monthOf, noonOf, priceText, searchable } from "./format";
import type { Channel, ChatMessage } from "./types";

/* Answers that come straight from the tables, without a model. A question
   counts as known only when every word of it is known: "geçen yıl kaç sipariş
   geldi" must not get the figure of today. Everything else is for the model. */

type Database = NonNullable<Awaited<ReturnType<typeof createClient>>>;
type Period = "today" | "yesterday" | "week" | "last_week" | "month";
export type Known =
  | { topic: "hello" | "stock" | "shipping" | "pending" | "alerts" }
  | { topic: "sales" | "best"; period: Period };
export type Answer = Pick<ChatMessage, "text" | "ranking" | "after"> & { period?: string };

export const lowStock = 10;

const periods: readonly [RegExp, Period][] = [
  [/\bgecen hafta(ki|nin)?\b/g, "last_week"],
  [/\bbu hafta(ki|nin)?\b/g, "week"],
  [/\bbu ay(ki|in)?\b/g, "month"],
  [/\bbugun(ku|un)?\b/g, "today"],
  [/\bdun(ku|un)?\b/g, "yesterday"],
];

/* Endings are listed, so that "azalmayan" or "onayla" is not taken for its opposite. */
const small = "lutfen|bana|benim|simdi|su|an|anda|var|mi|mu|merhaba|selam|goster|gosterir|misin|musun|toplam";
const products = "urun(ler|lerim|lerin|lerimi|lerimin|u|um)?";
const orders = "siparis(ler|lerim|leri|lerimi|im|i|in)?";
const which = "hangi|hangisi|hangileri|neler|listele|kac|tane|adet|olan|olanlar";
const topics: readonly { topic: Exclude<Known["topic"], "hello">; needs: RegExp; words: string }[] = [
  { topic: "best", needs: /\ben cok sat(an|ilan|tigim)/, words: `en|cok|sat(an|anlar|anlari|ilan|ilanlar|tigim)|${products}|${which}` },
  {
    topic: "stock",
    needs: /\bsto[kg]|\btuken/,
    words: `stok(ta|lar|larim|u|um|umu|umda)?|stog(u|um|umu)|az|azal(an|anlar|di|iyor|mis)|dusuk|bit(en|enler|iyor|ecek|mek)|uzere|tuken(en|enler|iyor|ecek|mek)|kalan|${products}|${which}`,
  },
  {
    topic: "shipping",
    needs: /\bkargo|\bhazirlan/,
    words: `kargo(da|daki|dakiler|dakileri|ya|lar|lanacak)?|hazirlan(an|anlar|iyor|acak)|verilecek|bekle(yen|yenler|yenleri|yenlerim|yor)|${orders}|${which}`,
  },
  {
    topic: "pending",
    needs: /\bonay\w* bekle|\bonay kuyrug|\bbekleyen taslak/,
    words: `onay(im|imi|i)?|kuyrug(u|um|unda|umda)|bekle(yen|yenler|yenleri|yor)|taslak(lar|larim|lari)?|ilan(lar|larim)?|cevap(lar|larim)?|ne|${which}`,
  },
  { topic: "alerts", needs: /\buyari/, words: `uyari(lar|larim|lari|m)?|acik|yeni|ne|${which}` },
  {
    topic: "sales",
    needs: /\bsiparis|\bsatis|\bsatt|\bciro/,
    words: `siparis(im|ler|lerim)?|satis(im|lar|larim)?|satt(im|ik)|ciro(m|su)?|gel(di|en)|al(dim|dik)|yap(tim|tik|ildi)|ol(du|an)|kac|ne|kadar|tane|adet|nedir`,
  },
];

export function readQuestion(question: string): Known | undefined {
  let text = searchable(question).replace(/['’]/g, "").replace(/[^\p{L}\p{N}]+/gu, " ").trim();
  if (/^(merhaba|selam|selamlar|merhabalar)$/.test(text)) return { topic: "hello" };
  const found = periods.filter(([pattern, period]) => {
    const rest = text.replace(pattern, " ");
    const hit = rest !== text;
    text = rest;
    return hit && period;
  });
  if (found.length > 1) return undefined;
  const period = found[0]?.[1];
  // Taking the period out may leave gaps.
  text = text.replace(/ +/g, " ").trim();

  for (const { topic, needs, words } of topics) {
    if (!needs.test(text)) continue;
    const known = new RegExp(`^(${words}|${small})$`);
    if (!text.split(" ").every((word) => known.test(word))) continue;
    if (topic === "best") return { topic, period: period ?? "week" };
    if (topic === "sales") return period && { topic, period };
    // These tell how things stand now.
    if (!period || period === "today") return { topic };
  }
  return undefined;
}

function rowsOf<Row>({ data, error }: { data: unknown; error: { code: string } | null }) {
  if (error) throw new Error(`answer query failed: ${error.code}`);
  return (data ?? []) as Row[];
}

const oneDay = 24 * 60 * 60_000;

/** First and last day, both counted, and how the panel calls them. */
export function spanOf(period: Period, now: Date) {
  const week = lastSevenDays(now);
  const back = (date: Date, days: number) => new Date(date.getTime() - days * oneDay);
  const [from, to, name] = {
    today: [week[6], week[6], "Bugün"],
    yesterday: [week[5], week[5], "Dün"],
    week: [week[0], week[6], "Son 7 günde"],
    last_week: [back(week[0], 7), back(week[6], 7), "Önceki 7 günde"],
    month: [monthOf(now).from, week[6], "Bu ay"],
  }[period] as [Date, Date, string];
  const dates = dayKey(from) === dayKey(to) ? longDate(from) : dateRange(from, to);
  return { from: dayKey(from), to: dayKey(to), name, dates };
}

type Total = { total: number; count: number };
type Sales = Total & { channels: Record<Channel, Total>; empty: boolean };

export async function salesOf(db: Database, from: string, to: string): Promise<Sales> {
  type Row = { channel: Channel; total: number; order_count: number };
  const rows = rowsOf<Row>(await db.from("daily_sales").select("channel, total, order_count").gte("day", from).lte("day", to));
  const sum = (some: readonly Row[]) => ({
    total: some.reduce((all, row) => all + row.total, 0),
    count: some.reduce((all, row) => all + row.order_count, 0),
  });
  return {
    ...sum(rows),
    empty: !rows.length,
    channels: {
      web: sum(rows.filter(({ channel }) => channel === "web")),
      marketplace: sum(rows.filter(({ channel }) => channel === "marketplace")),
    },
  };
}

/** Best sellers by pieces, and in how many orders they were found. */
export async function bestOf(db: Database, from: string, to: string) {
  type Row = {
    product_id: string | null; product_name: string; quantity: number; amount: number; order_id: string;
    product: { stock: number | null } | null;
  };
  const rows = rowsOf<Row>(
    await db
      .from("order_items")
      .select("product_id, product_name, quantity, amount, order_id, product:products(stock), order:orders!inner(ordered_at)")
      .neq("order.status", "cancelled")
      .gte("order.ordered_at", `${from}T00:00:00+03:00`)
      .lt("order.ordered_at", new Date(noonOf(to).getTime() + oneDay / 2).toISOString())
      .limit(1000),
  );
  const sums = new Map<string, { name: string; stock?: number; sold: number; amount: number }>();
  for (const { product_id, product_name, quantity, amount, product } of rows) {
    const key = product_id ?? product_name;
    const last = sums.get(key) ?? { name: product_name, stock: product?.stock ?? undefined, sold: 0, amount: 0 };
    sums.set(key, { ...last, sold: last.sold + quantity, amount: last.amount + amount });
  }
  return {
    orders: new Set(rows.map(({ order_id }) => order_id)).size,
    products: [...sums.values()].sort((a, b) => b.sold - a.sold || b.amount - a.amount),
  };
}

const lines = (...parts: (string | false | undefined)[]) => parts.filter(Boolean).join("\n");

export async function answerFrom(db: Database, known: Known, now: Date): Promise<Answer> {
  switch (known.topic) {
    case "hello":
      return { text: "Merhaba! Siparişlerini, satışlarını, stoğunu, kargoyu ve uyarılarını sorabilirsin." };

    case "sales": {
      const { from, to, name, dates } = spanOf(known.period, now);
      const { total, count, channels, empty } = await salesOf(db, from, to);
      if (empty) return { text: `${name} (${dates}) kayıtlı satış yok.` };
      return {
        text: lines(
          `${name} (${dates}) ${count} sipariş geldi, satış toplamı ${priceText(total)}.`,
          `Web mağaza: ${channels.web.count} sipariş, ${priceText(channels.web.total)}`,
          `Pazaryeri: ${channels.marketplace.count} sipariş, ${priceText(channels.marketplace.total)}`,
        ),
      };
    }

    case "best": {
      const { from, to, name, dates } = spanOf(known.period, now);
      const [{ products, orders }, sales] = await Promise.all([bestOf(db, from, to), salesOf(db, from, to)]);
      if (!products.length) return { text: `${name} (${dates}) ürün dökümü olan sipariş yok.` };
      return {
        // The daily totals can know more orders than arrived one by one.
        text: sales.count > orders
          ? `${name} en çok satan ürünlerin aşağıda. Ürün dökümü ${orders} siparişte kayıtlı, dönemin toplamı ${sales.count} sipariş. Sıralama yalnız dökümü olanlara göre.`
          : `${name} en çok satan ürünlerin:`,
        ranking: products.slice(0, 3).map((product) => ({
          ...product,
          ...(product.stock !== undefined && product.stock <= lowStock && { low: true }),
        })),
        period: dates,
      };
    }

    case "stock": {
      type Row = { name: string; stock: number };
      const [low, alerts] = await Promise.all([
        db.from("products").select("name, stock", { count: "exact" }).lte("stock", lowStock).order("stock").limit(10),
        db.from("alerts").select("id", { count: "exact", head: true }).eq("status", "open").eq("kind", "stock"),
      ]);
      const rows = rowsOf<Row>(low);
      const more = (low.count ?? 0) - rows.length;
      return {
        text: lines(
          rows.length ? `Stoğu ${lowStock} adet ve altında olan ürünlerin:` : `Stoğu ${lowStock} adet ve altında olan ürünün yok.`,
          ...rows.map(({ name, stock }) => `• ${name}: ${stock ? `${stock} adet` : "tükendi"}`),
          more > 0 && `ve ${more} ürün daha.`,
          Boolean(alerts.count) && `Uyarılar sayfasında ${alerts.count} açık stok uyarın var.`,
        ),
      };
    }

    case "shipping": {
      type Row = { number: string; total: number };
      const group = async (status: "preparing" | "shipped", title: string) => {
        const result = await db
          .from("orders")
          .select("number, total", { count: "exact" })
          .eq("status", status)
          .order("ordered_at", { ascending: false })
          .limit(10);
        const rows = rowsOf<Row>(result);
        const count = result.count ?? rows.length;
        return lines(
          `${title}: ${count ? `${count} sipariş` : "yok"}`,
          ...rows.map(({ number, total }) => `• #${number}, ${priceText(total)}`),
          count > rows.length && `ve ${count - rows.length} sipariş daha.`,
        );
      };
      const [preparing, shipped] = await Promise.all([
        group("preparing", "Hazırlanan, kargoya verilmeyi bekleyen"),
        group("shipped", "Kargoda, yolda olan"),
      ]);
      return { text: `${preparing}\n${shipped}` };
    }

    case "pending": {
      const count = async (type: "listing" | "answer") => {
        const result = await db.from("drafts").select("id", { count: "exact", head: true }).eq("decision", "pending").eq("type", type);
        rowsOf(result);
        return result.count ?? 0;
      };
      const [listings, answers] = await Promise.all([count("listing"), count("answer")]);
      return {
        text: listings + answers
          ? `Onayını bekleyen ${listings + answers} taslak var: ${listings} ilan, ${answers} müşteri cevabı. Sen izin vermedikçe hiçbir şey yayınlanmaz.`
          : "Onayını bekleyen taslak yok.",
      };
    }

    case "alerts": {
      const result = await db
        .from("alerts").select("title", { count: "exact" }).eq("status", "open").order("raised_at", { ascending: false }).limit(10);
      const rows = rowsOf<{ title: string }>(result);
      return {
        text: rows.length
          ? lines(`${result.count} açık uyarın var:`, ...rows.map(({ title }) => `• ${title}`))
          : "Açık uyarın yok.",
      };
    }
  }
}

/** What the model may know. No customer, no order number, no name of the shop. */
export async function shopFacts(db: Database, now: Date) {
  type Product = { name: string; stock: number | null; price: number | null };
  const spans = (["today", "yesterday", "week", "last_week", "month"] as const).map((period) => spanOf(period, now));
  const countOrders = async (status: string) => {
    const result = await db.from("orders").select("id", { count: "exact", head: true }).eq("status", status);
    rowsOf(result);
    return result.count ?? 0;
  };
  const [sales, best, products, preparing, shipped] = await Promise.all([
    Promise.all(spans.map(({ from, to }) => salesOf(db, from, to))),
    bestOf(db, spans[2].from, spans[2].to),
    db.from("products").select("name, stock, price").order("stock", { nullsFirst: false }).limit(30),
    countOrders("preparing"),
    countOrders("shipped"),
  ]);
  return {
    bugun: longDate(now),
    satislar: spans.map(({ name, dates }, index) => ({
      donem: `${name} (${dates})`,
      siparis: sales[index].count,
      toplam: money(sales[index].total),
      web: money(sales[index].channels.web.total),
      pazaryeri: money(sales[index].channels.marketplace.total),
    })),
    hazirlanan_siparis: preparing,
    kargodaki_siparis: shipped,
    son_7_gun_cok_satan: best.products.slice(0, 5).map(({ name, sold }) => ({ urun: name, adet: sold })),
    urunler: rowsOf<Product>(products).map(({ name, stock, price }) => ({
      urun: name,
      stok: stock ?? "bilinmiyor",
      fiyat: price ? priceText(price) : "yok",
    })),
  };
}
