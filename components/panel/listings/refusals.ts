import type { ListingRefusal } from "@/lib/panel/types";

/** What the seller reads when a listing was not changed. */
export const refusalText: Record<ListingRefusal, string> = {
  missing: "Bu ürün artık bulunamıyor. İlanlar sayfasına dönüp tekrar bak.",
  running: "Ajan şu an bu ürünün ilanını yazıyor. Bir iki dakika sonra tekrar dene.",
  failed: "Kaydedilemedi, hiçbir şey değişmedi. Bağlantını kontrol edip tekrar dene.",
};
