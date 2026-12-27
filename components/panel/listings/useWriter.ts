import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { writeListing } from "@/lib/panel/agentClient";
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

/** The panel owns the queue. Changing pages keeps the job, leaving the panel ends the batch. */
export function useWriter() {
  const router = useRouter();
  const [syncing, refresh] = useTransition();
  const [queued, setQueued] = useState<readonly string[]>([]);
  const [failures, setFailures] = useState<ReadonlyMap<string, string>>(new Map());
  /** New drafts whose cards have not shown it yet. */
  const [written, setWritten] = useState<ReadonlySet<string>>(new Set());
  const busy = useRef(false);
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; };
  }, []);

  /** Answers how many drafts were written. */
  async function write(ids: readonly string[]) {
    if (!mounted.current || busy.current || !ids.length) return 0;
    busy.current = true;
    setQueued(ids);
    let count = 0;
    let stop: WriteResult | undefined;
    for (const [index, id] of ids.entries()) {
      // The answer can get lost after the draft was written.
      const result: WriteResult | "lost" = stop ?? (await writeListing(id).catch(() => "lost" as const));
      if (!mounted.current) break;
      if (result !== "lost" && final.includes(result)) stop = result;
      if (result === "done") {
        count += 1;
        setWritten((last) => new Set(last).add(id));
      }
      if (result === "done" || result === "written" || result === "lost") refresh(() => router.refresh());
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
    return count;
  }

  /** The card has shown its new draft. */
  function settle(id: string) {
    setWritten((last) => new Set([...last].filter((other) => other !== id)));
  }

  return { write, queued, failures, written, settle, syncing };
}
