"use client";

import { useEffect, useRef, useState } from "react";
import { CameraIcon, PlusIcon } from "@/components/marketing/icons";
import { Button } from "@/components/ui/Button";
import { FieldError } from "@/components/ui/Input";
import { SwapLabel } from "@/components/ui/SwapLabel";
import { cx } from "@/lib/cx";
import { addPhoto } from "@/lib/panel/actions";
import { isPhoto, photoFiles } from "@/lib/panel/photos";
import { sendPhoto } from "@/lib/panel/sendPhoto";
import { shrinkPhoto } from "@/lib/panel/shrinkPhoto";
import { ArrowUpIcon, StarIcon } from "../icons";
import { Outcome } from "../Notes";
import { usePanel } from "../PanelState";
import styles from "./Listings.module.css";

/** Answers the id of the new product. */
async function upload(photo: Blob) {
  const path = await sendPhoto(photo);
  // The file is named after the product.
  return path && (await addPhoto(path)) ? path.split(/[/.]/)[1] : undefined;
}

type PhotoDropProps = {
  /** The model is connected. Without it a photo only waits as a draft. */
  connected: boolean;
  /** Photos the agent still has to write about. */
  writing: number;
  /** Answers how many drafts were written. */
  onWrite: (ids: readonly string[]) => Promise<number>;
};

/** Chosen or dropped photos become drafts, with text when the agent may write. */
export function PhotoDrop({ connected, writing, onWrite }: PhotoDropProps) {
  const { save, settings } = usePanel();
  const automatic = connected && settings.autoDraft;
  const input = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);
  const [done, setDone] = useState<string>();
  /** Photos still on their way. */
  const [left, setLeft] = useState(0);
  const [error, setError] = useState<string>();
  const [dropNotice, setDropNotice] = useState<string>();
  const busy = left > 0 || writing > 0;
  const work = left ? "sending" : writing ? "writing" : undefined;

  useEffect(() => {
    function outside(event: DragEvent) {
      if (event.defaultPrevented || !event.dataTransfer?.types.includes("Files")) return;
      event.preventDefault();
      if (event.type === "drop") {
        setOver(false);
        setDropNotice("Fotoğraf eklenmedi. Dosyayı “Yeni ürün mü var?” alanına bırak.");
      }
    }
    window.addEventListener("dragover", outside);
    window.addEventListener("drop", outside);
    return () => {
      window.removeEventListener("dragover", outside);
      window.removeEventListener("drop", outside);
    };
  }, []);

  async function add(files: FileList) {
    if (busy) {
      setDropNotice("Yeni dosya eklenmedi. Devam eden işlem bitince tekrar bırak.");
      return;
    }
    setDropNotice(undefined);
    const all = [...files];
    const good = all.filter(isPhoto);
    const refused = all.length - good.length;
    setDone(undefined);
    setError(refused ? `${refused} dosya eklenmedi. En fazla 10 MB boyutunda JPG, PNG ya da WebP seç.` : undefined);
    const stored: string[] = [];
    let unreadable = 0;
    for (const [index, file] of good.entries()) {
      setLeft(good.length - index);
      const photo = await shrinkPhoto(file);
      if (!photo) unreadable += 1;
      else await save(async () => {
        const id = await upload(photo);
        if (id) stored.push(id);
        return Boolean(id);
      });
    }
    setLeft(0);
    const lost = good.length - unreadable - stored.length;
    const problems = [
      refused && `${refused} dosya eklenmedi. En fazla 10 MB boyutunda JPG, PNG ya da WebP seç.`,
      unreadable && `${unreadable} dosya fotoğraf olarak açılamadı. Başka bir dosya seç.`,
      lost && `${lost} fotoğraf yüklenemedi. Bağlantını kontrol edip tekrar dene. Bir hesapta en fazla 200 fotoğraf durabilir.`,
    ].filter(Boolean);
    setError(problems.join(" ") || undefined);
    if (!stored.length) return;
    if (!automatic) {
      setDone(`${stored.length} fotoğraf kaydedildi, taslaklarında duruyor. ${connected ? "Hazır olduğunda “İlanı yazdır” düğmesine bas." : "İlanını “Düzenle” ile kendin yazabilirsin."}`);
      return;
    }
    const written = await onWrite(stored);
    const without = stored.length - written;
    setDone(written ? `${written} ilan taslağı onayını bekliyor. Fiyatını ekleyip kontrol et.` : undefined);
    if (without) setError([...problems, `${without} fotoğraf kaydedildi ama ilanı yazılamadı. Sebebi ürünün altında yazıyor.`].join(" "));
  }

  return (
    <section
      aria-labelledby="yeni-urun"
      onDragOver={(event) => {
        if (!event.dataTransfer.types.includes("Files")) return;
        event.preventDefault();
        setOver(true);
      }}
      onDragLeave={({ currentTarget, relatedTarget }) => {
        if (!currentTarget.contains(relatedTarget as Node | null)) setOver(false);
      }}
      onDrop={(event) => {
        if (!event.dataTransfer.types.includes("Files")) return;
        event.preventDefault();
        setOver(false);
        add(event.dataTransfer.files);
      }}
      className={cx("relative rounded-xl border-2 border-dashed border-decor p-5 md:p-6", over ? "bg-accent-soft" : "bg-card")}
    >
      <svg aria-hidden="true" data-over={over || undefined} data-work={work} className={styles.edge}>
        <rect width="100%" height="100%" rx="27" pathLength={1} />
        <rect width="100%" height="100%" rx="27" pathLength={1} className={styles.runner} />
      </svg>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-4">
        <span
          aria-hidden="true"
          data-over={over || undefined}
          data-work={work}
          className={cx(styles.camera, "grid size-16 shrink-0 place-items-center overflow-clip rounded-lg text-info-ink *:col-start-1 *:row-start-1", over ? "bg-card" : "bg-accent-soft")}
        >
          <CameraIcon className={cx(styles.idle, "size-6")} />
          <ArrowUpIcon className={cx(styles.sending, "size-6")} />
          <span className={styles.writing}>
            <StarIcon className="size-4" />
            <i /><i />
          </span>
        </span>
        <div className="min-w-52 flex-1">
          <h2 id="yeni-urun" className="text-title leading-snug font-semibold">Yeni ürün mü var?</h2>
          <p className="mt-1 text-sm text-body">
            {!connected
              ? "Fotoğrafını buraya bırak, sonra “Düzenle” ile ilanını yaz. Yapay zekâ bağlandığında ilanı ajan yazacak."
              : automatic
                ? "Fotoğrafını buraya bırak, ilan taslağını ajan yazsın. Onay yine senden."
                : "Fotoğrafını buraya bırak, ilanı ne zaman yazdıracağını sen seç."}
          </p>
          {connected && (
            <p className="mt-1 text-xs text-muted">
              İlan yazılırken fotoğraf dış bir yapay zekâ hizmetine gönderilir ve orada saklanabilir. Yüz, adres ya da kişisel bilgi görünen fotoğraf ekleme.
            </p>
          )}
        </div>
        <input
          ref={input}
          type="file"
          accept={photoFiles}
          multiple
          hidden
          onChange={({ target }) => {
            if (target.files?.length) add(target.files);
            target.value = "";
          }}
        />
        <Button className={styles.pick} size="sm" leadingIcon={<PlusIcon />} aria-disabled={busy} onClick={() => busy || input.current?.click()}>
          <SwapLabel>{left ? `Yükleniyor… ${left}` : writing ? `İlan yazılıyor… ${writing}` : "Fotoğraf seç"}</SwapLabel>
        </Button>
      </div>
      <Outcome
        text={done}
        className="mt-4"
      />
      <div role="alert">
        {error && <FieldError id="fotograf-hatasi">{error}</FieldError>}
        {dropNotice && <FieldError id="birakma-hatasi">{dropNotice}</FieldError>}
      </div>
    </section>
  );
}
