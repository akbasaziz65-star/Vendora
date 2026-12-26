"use client";

import { useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { removeListing } from "@/lib/panel/actions";
import type { ListingDetails } from "@/lib/panel/types";
import { Outcome } from "../Notes";
import { refusalText } from "./refusals";

const leaving = (error: unknown) =>
  typeof error === "object" && error !== null && "digest" in error && String(error.digest).startsWith("NEXT_REDIRECT");

/** Asks once more, because nothing brings the product back. */
export function RemoveListing({ listing: { id, published } }: { listing: ListingDetails }) {
  const root = useRef<HTMLElement>(null);
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();

  function ask(next: boolean, problem?: string) {
    setAsking(next);
    setError(problem);
    // The pressed button is gone; the reader goes on from the text.
    root.current?.focus({ preventScroll: true });
  }

  async function remove() {
    setBusy(true);
    let problem = "Bağlantı koptu, ürünün silinip silinmediğini bilmiyoruz. Sayfayı yenileyip bak.";
    try {
      problem = refusalText[await removeListing(id)];
    } catch (thrown) {
      // It worked: the list is on its way.
      if (leaving(thrown)) return;
    }
    setBusy(false);
    ask(false, problem);
  }

  return (
    <section ref={root} tabIndex={-1} aria-labelledby="urunu-kaldir" className="rounded-xl bg-card p-5 md:p-6">
      <h2 id="urunu-kaldir" className="text-title font-semibold">Ürünü kaldır</h2>
      <p className="mt-2 text-sm text-body">
        Ürün, fotoğrafı ve onay bekleyen ilanı Vendora’dan silinir. Geçmiş siparişlerin ve müşteri soruların kalır.
        {published && " Pazaryerindeki ilan kapanmaz, onu pazaryerinden kapatman gerekir."}
      </p>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        {asking ? (
          <>
            <p className="w-full text-sm font-medium">Bu ürün geri getirilemez. Silinsin mi?</p>
            <Button size="sm" variant="destructive" disabled={busy} onClick={remove}>
              {busy ? "Siliniyor…" : "Evet, sil"}
            </Button>
            <Button size="sm" variant="secondary" disabled={busy} onClick={() => ask(false)}>Vazgeç</Button>
          </>
        ) : (
          <Button size="sm" variant="destructive" onClick={() => ask(true)}>Ürünü kaldır</Button>
        )}
      </div>
      <Outcome failed text={error} className="mt-4" />
    </section>
  );
}
