"use client";

import { useRef, useState } from "react";
import { CameraIcon, PlusIcon } from "@/components/marketing/icons";
import { Button } from "@/components/ui/Button";
import { FieldError } from "@/components/ui/Input";
import { cx } from "@/lib/cx";
import { addPhoto, startPhoto } from "@/lib/panel/actions";
import { largestPhoto, photoTypes } from "@/lib/panel/photos";
import { Outcome } from "../Notes";
import { usePanel } from "../PanelState";

const accepted = Object.keys(photoTypes);

/** Straight to the storage, so a large photo does not pass through the site. */
async function upload(file: File) {
  const target = await startPhoto(file.type, file.size);
  if (!target) return false;
  const { ok } = await fetch(target.url, { method: "PUT", body: file, headers: { "content-type": file.type } });
  return ok && addPhoto(target.path);
}

/** Chosen or dropped photos become drafts without text. */
export function PhotoDrop() {
  const { save } = usePanel();
  const input = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);
  const [added, setAdded] = useState(0);
  /** Photos still on their way. */
  const [left, setLeft] = useState(0);
  const [error, setError] = useState<string>();

  async function add(files: FileList) {
    if (left) return;
    const all = [...files];
    const good = all.filter(({ type, size }) => accepted.includes(type) && size > 0 && size <= largestPhoto);
    const refused = all.length - good.length;
    setAdded(0);
    setError(refused ? `${refused} dosya eklenmedi. En fazla 10 MB boyutunda JPG, PNG ya da WebP seç.` : undefined);
    let stored = 0;
    for (const [index, file] of good.entries()) {
      setLeft(good.length - index);
      if (await save(() => upload(file))) stored += 1;
    }
    setLeft(0);
    setAdded(stored);
    const lost = good.length - stored;
    if (lost) setError(`${lost} fotoğraf yüklenemedi. Bağlantını kontrol edip tekrar dene. Bir hesapta en fazla 200 fotoğraf durabilir.`);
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
        event.preventDefault();
        setOver(false);
        add(event.dataTransfer.files);
      }}
      className={cx("rounded-xl border-2 border-dashed p-5 md:p-6", over ? "border-ink bg-accent-soft" : "border-decor bg-card")}
    >
      <div className="flex flex-wrap items-center gap-x-5 gap-y-4">
        <span
          aria-hidden="true"
          className={cx("grid size-16 shrink-0 place-items-center rounded-lg bg-accent-soft text-info-ink transition-motion", over && "motion-safe:-translate-y-1 motion-safe:scale-110")}
        >
          <CameraIcon className="size-6" />
        </span>
        <div className="min-w-52 flex-1">
          <h2 id="yeni-urun" className="text-title leading-snug font-semibold">Yeni ürün mü var?</h2>
          <p className="mt-1 text-sm text-body">Fotoğrafını buraya bırak. Yapay zekâ bağlandığında ilanı ajan yazacak.</p>
        </div>
        <input
          ref={input}
          type="file"
          accept={accepted.join()}
          multiple
          hidden
          onChange={({ target }) => {
            if (target.files?.length) add(target.files);
            target.value = "";
          }}
        />
        <Button size="sm" leadingIcon={<PlusIcon />} aria-disabled={left > 0} onClick={() => left || input.current?.click()}>
          {left ? `Yükleniyor… ${left}` : "Fotoğraf seç"}
        </Button>
      </div>
      <Outcome
        text={added ? `${added} fotoğraf kaydedildi, taslaklarında duruyor. İlan metni yapay zekâ bağlandığında yazılacak.` : undefined}
        className="mt-4"
      />
      <div role="alert">{error && <FieldError id="fotograf-hatasi">{error}</FieldError>}</div>
    </section>
  );
}
