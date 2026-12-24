import type { Marketplace, ProductKind } from "@/lib/panel/types";

export const marketplaceNames: Record<Marketplace, string> = {
  trendyol: "Trendyol",
  hepsiburada: "Hepsiburada",
  etsy: "Etsy",
};

/** Field behind the icon, where a listing has no photo. */
export const productTones: Record<ProductKind, string> = {
  cup: "bg-success text-success-ink",
  cloth: "bg-track text-body",
  soap: "bg-accent-soft text-info-ink",
  board: "bg-warning text-warning-ink",
  candle: "bg-warning text-warning-ink",
  plate: "bg-info text-info-ink",
  jar: "bg-warning text-warning-ink",
  basket: "bg-track text-body",
  other: "bg-track text-body",
};

/** Follows an approval. Nothing leaves Vendora yet, and the text says so. */
export const approvedText = "Onaylandı. Pazaryeri bağlantısı hazır olunca gönderilecek.";

/** Follows a change that did not reach the database. The screen has already gone back. */
export const failedText = "Kaydedilemedi, değişiklik geri alındı. Bağlantını kontrol edip tekrar dene.";

/** Follows a request the agent cannot carry out yet. */
export const requestedText = (action: string) => `“${action}” isteğini işaretledik. Ajan bu işlemi henüz kendisi yapamıyor.`;
