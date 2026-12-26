import { useEffect, useRef, useState } from "react";
import { writeListing } from "@/lib/panel/actions";
import type { WriteResult } from "@/lib/panel/types";

/** What the seller reads when a photo did not become a draft. */
const reasons: Partial<Record<WriteResult | "lost", string>> = {
  lost: "Bağlantı koptu, sonucu bilmiyoruz. Sayfayı yenile, taslak yoksa yeniden dene.",
  not_connected: "Yapay zekâ henüz bağlı değil. Fotoğrafın duruyor.",
  missing: "Bu ürün bulunamadı. Sayfayı yenileyip tekrar bak.",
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
/** After these the next photo would end the same way. */
const final: readonly WriteResult[] = ["not_connected", "month", "day", "site_day", "minute", "provider_limit"];

/**
 * Has the agent write listings, one photo after the other. Takes the ids on the
 * page: React shows no newer page while an action runs, so a new photo has to be
 * in the list before the long wait starts.
 */
export function useWriter(shown: readonly string[]) {
  const [queued, setQueued] = useState<readonly string[]>([]);
  const [failures, setFailures] = useState<ReadonlyMap<string, string>>(new Map());
  const busy = useRef(false);
  const onPage = useRef(shown);
  useEffect(() => {
    onPage.current = shown;
  });

  async function arrival(ids: readonly string[]) {
    for (let turn = 0; turn < 30 && !ids.every((id) => onPage.current.includes(id)); turn += 1) {
      await new Promise((resolve) => setTimeout(resolve, 100));
    }
  }

  /** Answers how many drafts were written. */
  async function write(ids: readonly string[]) {
    if (busy.current || !ids.length) return 0;
    busy.current = true;
    setQueued(ids);
    await arrival(ids);
    let written = 0;
    let stop: WriteResult | undefined;
    for (const [index, id] of ids.entries()) {
      // The answer can get lost after the draft was written.
      const result = stop ?? (await writeListing(id).catch(() => "lost" as const));
      if (result !== "lost" && final.includes(result)) stop = result;
      if (result === "done") written += 1;
      setFailures((last) => {
        const next = new Map(last);
        const reason = reasons[result];
        if (reason) next.set(id, reason);
        else next.delete(id);
        return next;
      });
      setQueued(ids.slice(index + 1));
    }
    busy.current = false;
    return written;
  }

  return { write, queued, failures };
}
