import type { WriteResult } from "@/lib/panel/types";

/** Why a photo did not become a draft. The words of components/panel/listings/useWriter.ts, which only runs on the web. */
export const writeReasons: Record<Exclude<WriteResult, "done" | "written"> | "offline", string> = {
  offline: "Bağlantı koptu, sonucu bilmiyoruz. Fotoğrafın duruyor. Biraz sonra bak, taslak yoksa yeniden dene.",
  not_connected: "Yapay zekâ henüz bağlı değil. Fotoğrafın duruyor, ilanını “Düzenle” ile kendin yazabilirsin.",
  missing: "Bu ürün artık bulunamıyor.",
  running: "Bu fotoğraf için ilan zaten yazılıyor. Birkaç dakika sonra tekrar bak.",
  month: "Bu ayki ilan hakkın doldu. Fotoğrafın duruyor, yeni ayda yazdırabilirsin.",
  day: "Bugünkü deneme sınırına ulaştın. Fotoğrafın duruyor, yarın yeniden deneyebilirsin.",
  site_day: "Ajan bugün daha fazla ilan yazamıyor. Fotoğrafın duruyor, yarın yeniden deneyebilirsin.",
  minute: "Ajan şu an yoğun. Bir dakika sonra yeniden dene.",
  provider_limit: "Yapay zekâ hizmeti şu an yoğun. Biraz sonra yeniden dene, ilan hakkından düşmedi.",
  large: "Bu fotoğraf ajan için çok büyük. Fotoğrafı yeniden ekle, küçültülerek yüklenir.",
  no_product: "Ajan fotoğrafta bir ürün seçemedi. Ürünün net göründüğü bir fotoğraf dene.",
  failed: "İlan yazılamadı, ilan hakkından düşmedi. Yeniden deneyebilirsin.",
};
