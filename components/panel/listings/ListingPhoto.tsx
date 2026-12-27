"use client";

import { useRef, useState } from "react";
import { CameraIcon } from "@/components/marketing/icons";
import { Button } from "@/components/ui/Button";
import { FieldError } from "@/components/ui/Input";
import { SwapLabel } from "@/components/ui/SwapLabel";
import { changePhoto } from "@/lib/panel/actions";
import { isPhoto, photoFiles } from "@/lib/panel/photos";
import { sendPhoto } from "@/lib/panel/sendPhoto";
import { shrinkPhoto } from "@/lib/panel/shrinkPhoto";
import type { ListingDetails, ListingRefusal } from "@/lib/panel/types";
import { productIcons } from "../icons";
import { productTones } from "../names";
import { Outcome } from "../Notes";
import { usePanel } from "../PanelState";
import { PhotoStage } from "./PhotoStage";
import styles from "./PhotoStage.module.css";
import { refusalText } from "./refusals";

/** The photo is stored as soon as it is chosen, apart from the text. */
export function ListingPhoto({ listing: { id, kind, photo, status } }: { listing: ListingDetails }) {
  const { save } = usePanel();
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<string>();
  const [error, setError] = useState<string>();
  const Icon = productIcons[kind];

  async function change(file: File) {
    if (busy) return;
    setDone(undefined);
    setError(undefined);
    if (!isPhoto(file)) return setError("Bu dosya eklenemedi. En fazla 10 MB boyutunda JPG, PNG ya da WebP seç.");
    setBusy(true);
    const smaller = await shrinkPhoto(file);
    let result: "saved" | "lost" | ListingRefusal = "lost";
    if (smaller) {
      await save(async () => {
        const path = await sendPhoto(smaller);
        if (path) result = await changePhoto(id, path);
        return result === "saved";
      });
    }
    setBusy(false);
    if (!smaller) return setError("Bu dosya fotoğraf olarak açılamadı. Başka bir dosya seç.");
    // TypeScript does not see the assignment inside the callback.
    const outcome = result as "saved" | "lost" | ListingRefusal;
    if (outcome === "saved") setDone(status === "draft" ? "Fotoğraf kaydedildi." : "Fotoğraf kaydedildi. İlan yeniden onayını bekliyor.");
    else if (outcome === "lost") setError("Fotoğraf yüklenemedi. Bağlantını kontrol edip tekrar dene. Bir hesapta en fazla 200 fotoğraf durabilir.");
    else setError(refusalText[outcome]);
  }

  return (
    <section aria-labelledby="fotograf" className="rounded-xl bg-card p-5 md:p-6">
      <h2 id="fotograf" className="text-title font-semibold">Fotoğraf</h2>
      <PhotoStage id={id} src={photo} alt="Ürünün şu anki fotoğrafı" busy={busy} ground={productTones[kind]}>
        <Icon strokeWidth={1.8} className="size-12" />
        <span className="sr-only">Bu ürünün fotoğrafı yok</span>
      </PhotoStage>
      <input
        ref={input}
        type="file"
        accept={photoFiles}
        hidden
        onChange={({ target }) => {
          if (target.files?.[0]) change(target.files[0]);
          target.value = "";
        }}
      />
      <Button
        variant="secondary"
        size="sm"
        leadingIcon={<CameraIcon />}
        aria-disabled={busy}
        onClick={() => busy || input.current?.click()}
        className={`${styles.shutter} mt-4`}
      >
        <SwapLabel>{busy ? "Yükleniyor…" : photo ? "Fotoğrafı değiştir" : "Fotoğraf ekle"}</SwapLabel>
      </Button>
      <p className="mt-3 text-xs text-muted">
        {photo ? "Yeni fotoğraf hemen kaydedilir, eskisi silinir." : "Seçtiğin fotoğraf hemen kaydedilir."}
        {status !== "draft" && " İlan yeniden onayına düşer."}
      </p>
      <Outcome text={done} className="mt-4" />
      <div role="alert">{error && <FieldError id="fotograf-hatasi">{error}</FieldError>}</div>
    </section>
  );
}
