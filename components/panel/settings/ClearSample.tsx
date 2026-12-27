"use client";

import { useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { clearSample } from "@/lib/panel/actions";
import { failedText } from "../names";
import { Outcome } from "../Notes";
import { usePanel } from "../PanelState";

/** Asks once more, because nothing brings the sample back. */
export function ClearSample({ sample }: { sample: boolean }) {
  const { save } = usePanel();
  const root = useRef<HTMLElement>(null);
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState<boolean>();
  if (!sample && !saved) return null;

  async function clear() {
    setBusy(true);
    const done = await save(clearSample);
    setBusy(false);
    setAsking(false);
    setSaved(done);
    root.current?.focus({ preventScroll: true });
  }

  return (
    <section ref={root} tabIndex={-1} aria-labelledby="ornek-veri" className="mt-4 rounded-xl bg-card p-5 md:p-6">
      <h2 id="ornek-veri" className="text-title font-semibold">Örnek veri</h2>
      {sample && (
        <>
          <p className="mt-2 text-sm text-body">
            Paneldeki siparişler, satışlar, taslaklar, uyarılar, sohbetler ve bağlı mağazalar örnek. Temizlersen hepsi silinir ve
            mağazan Ücretsiz pakette boş açılır. Ayarların ve eklediğin fotoğraflar kalır.
          </p>
          <div key={asking ? "ask" : "start"} className="stagger mt-4 flex flex-wrap items-center gap-3 [&>*]:animate-fade-up">
            {asking ? (
              <>
                <p className="w-full text-sm font-medium">Örnek veri geri getirilemez. Silinsin mi?</p>
                <Button size="sm" variant="destructive" disabled={busy} onClick={clear}>
                  {busy ? "Siliniyor…" : "Evet, sil"}
                </Button>
                <Button size="sm" variant="secondary" disabled={busy} onClick={() => setAsking(false)}>Vazgeç</Button>
              </>
            ) : (
              <Button size="sm" variant="destructive" onClick={() => setAsking(true)}>Örnek veriyi temizle</Button>
            )}
          </div>
        </>
      )}
      <Outcome
        failed={saved === false}
        text={saved === undefined ? undefined : saved ? "Örnek veri silindi. Mağazan artık boş ve Ücretsiz pakette." : failedText}
        className="mt-4"
      />
    </section>
  );
}
