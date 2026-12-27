"use client";

import Link from "next/link";
import { useId, useRef, useState } from "react";
import { ArrowLeftIcon } from "@/components/marketing/icons";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Checkbox } from "@/components/ui/Checkbox";
import { FieldError, Input } from "@/components/ui/Input";
import { SwapLabel } from "@/components/ui/SwapLabel";
import { cx } from "@/lib/cx";
import { saveListing } from "@/lib/panel/actions";
import { priceInput, readPrice } from "@/lib/panel/format";
import { productKinds } from "@/lib/panel/kinds";
import type { ListingDetails, ListingRefusal, ListingSaved, ListingValues, Marketplace, ProductKind } from "@/lib/panel/types";
import { FocusLine } from "../FocusLine";
import { ChevronDownIcon, productIcons } from "../icons";
import { listingLooks, marketplaceNames, productKindNames } from "../names";
import { panelRoutes } from "../navigation";
import { Note, Outcome } from "../Notes";
import { usePanel } from "../PanelState";
import { StatusBadge } from "../StatusBadge";
import { TextArea } from "../TextArea";
import styles from "./Editor.module.css";
import { ListingPhoto } from "./ListingPhoto";
import { refusalText } from "./refusals";
import { RemoveListing } from "./RemoveListing";
import { useLeaveGuard } from "./useLeaveGuard";

/** As typed. Numbers are read when the seller saves. */
type Form = { title: string; description: string; kind: ProductKind; price: string; stock: string; marketplaces: readonly Marketplace[] };
type Errors = Partial<Record<"title" | "description" | "price" | "stock" | "marketplaces", string>>;

const formOf = (listing: ListingDetails): Form => ({
  // A photo without text carries the name the database gave it.
  title: listing.title === "Yeni ürün" ? "" : listing.title,
  description: listing.description,
  kind: listing.kind,
  price: priceInput(listing.price),
  stock: String(listing.stock ?? ""),
  marketplaces: listing.marketplaces,
});
/** What a buyer sees. A change to it needs an approval. */
const shown = ({ title, description, price, marketplaces }: Form) =>
  JSON.stringify([title.trim(), description.trim(), readPrice(price) ?? price.trim(), [...marketplaces].sort()]);
const all = (form: Form) => JSON.stringify([shown(form), form.kind, form.stock.trim()]);
/** Fields that are not stored as they stand. Only the marks beside them ask. */
const differences = (form: Form, stored: Form) => ({
  title: form.title.trim() !== stored.title.trim(),
  description: form.description.trim() !== stored.description.trim(),
  kind: form.kind !== stored.kind,
  price: (readPrice(form.price) ?? form.price.trim()) !== (readPrice(stored.price) ?? stored.price.trim()),
  stock: form.stock.trim() !== stored.stock.trim(),
  marketplaces: [...form.marketplaces].sort().join() !== [...stored.marketplaces].sort().join(),
});

/** Only what is wrong; for the queue also what is missing. */
function check(form: Form, complete: boolean): Errors {
  const stock = form.stock.trim();
  return {
    title: form.title.trim() ? undefined : "Başlık boş olamaz. Ürününü birkaç kelimeyle anlat.",
    description: complete && !form.description.trim() ? "Onaya göndermek için bir açıklama yaz." : undefined,
    price: form.price.trim()
      ? (readPrice(form.price) ?? 1e10) < 1e10 ? undefined : "Fiyatı 0’dan büyük bir sayı olarak yaz. Örnek: 1.250,50"
      : complete ? "Onaya göndermek için bir fiyat yaz." : undefined,
    stock: !stock || (/^\d+$/.test(stock) && Number(stock) <= 1_000_000) ? undefined : "Stoğu 0 ile 1.000.000 arasında bir tam sayı olarak yaz.",
    marketplaces: complete && !form.marketplaces.length ? "Onaya göndermek için en az bir pazaryeri seç." : undefined,
  };
}

const savedText: Record<ListingSaved, string> = {
  draft: "Taslak kaydedildi. Hazır olduğunda onaya gönder.",
  waiting: "Kaydedildi. İlan onay kuyruğunda, onaylamadan gönderilmez.",
  approved: "Kaydedildi. İlanın onayı duruyor.",
  live: "Kaydedildi.",
};

export function ListingEditor({ listing }: { listing: ListingDetails }) {
  const { save, stores } = usePanel();
  const id = useId();
  const root = useRef<HTMLFormElement>(null);
  const [form, setForm] = useState(() => formOf(listing));
  const [stored, setStored] = useState(form);
  const [errors, setErrors] = useState<Errors>({});
  const [busy, setBusy] = useState<"save" | "submit">();
  const [outcome, setOutcome] = useState<{ text: string; failed?: boolean }>();
  const changed = all(form) !== all(stored);
  useLeaveGuard(changed);

  const { status, draftId } = listing;
  const { tone, label } = listingLooks[status];
  // A published listing has no draft of its own: a new text goes straight to the queue.
  const toQueue = status === "live" && shown(form) !== shown(stored);
  const differs = differences(form, stored);
  const KindIcon = productIcons[form.kind];

  function set(values: Partial<Form>) {
    setForm((last) => ({ ...last, ...values }));
    setErrors((last) => ({ ...last, ...Object.fromEntries(Object.keys(values).map((name) => [name, undefined])) }));
    setOutcome(undefined);
  }

  async function send(submit: boolean) {
    if (busy) return;
    const found = check(form, submit || toQueue);
    setErrors(found);
    setOutcome(undefined);
    if (Object.values(found).some(Boolean)) {
      // After React has marked the fields.
      requestAnimationFrame(() => root.current?.querySelector<HTMLElement>("[aria-invalid=true]")?.focus());
      return;
    }
    const sent = form;
    const values: ListingValues = {
      title: sent.title.trim(),
      description: sent.description.trim(),
      kind: sent.kind,
      price: readPrice(sent.price),
      stock: sent.stock.trim() ? Number(sent.stock) : undefined,
      marketplaces: sent.marketplaces,
    };
    setBusy(submit ? "submit" : "save");
    let result: { saved: ListingSaved } | { refused: ListingRefusal } = { refused: "failed" };
    await save(async () => {
      result = await saveListing(listing.id, values, submit);
      return "saved" in result;
    });
    setBusy(undefined);
    // TypeScript does not see the assignment inside the callback.
    const answer = result as { saved: ListingSaved } | { refused: ListingRefusal };
    if ("saved" in answer) {
      setStored(sent);
      setOutcome({ text: savedText[answer.saved] });
    } else setOutcome({ text: refusalText[answer.refused], failed: true });
  }

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-x-5 gap-y-2">
        <Link href={panelRoutes.listings} className={cx(styles.back, "inline-flex min-h-11 items-center gap-2 rounded-sm text-ui font-medium underline-offset-3 hover:underline")}>
          <ArrowLeftIcon className="size-4" />
          İlanlara dön
        </Link>
        <StatusBadge tone={tone}>{label}</StatusBadge>
      </div>
      <div data-cascade="" className="mt-3 grid gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:items-start">
        <ListingPhoto listing={listing} />
        <form
          ref={root}
          noValidate
          onSubmit={(event) => {
            event.preventDefault();
            send(false);
          }}
          aria-labelledby={`${id}-heading`}
          className={cx(styles.fields, "relative grid gap-5 rounded-xl bg-card p-5 md:p-6")}
        >
          <h2 id={`${id}-heading`} className="text-title font-semibold">İlan bilgileri</h2>
          {status === "waiting" && <Note look="info">Bu ilan onayını bekliyor. Buradaki değişiklik kuyruktaki taslağa da yazılır.</Note>}
          {status === "approved" && <Note look="info">Bu ilanı onayladın, henüz gönderilmedi. Metni, fiyatı ya da pazaryerini değiştirirsen yeniden onayını bekler.</Note>}
          {status === "live" && <Note look="info">Bu ilan yayında. Metin, fiyat ve pazaryeri değişikliği önce onay kuyruğuna gider.</Note>}
          <div className={styles.field} data-changed={differs.title || undefined}>
            <Input
              label="Başlık"
              maxLength={120}
              value={form.title}
              error={errors.title}
              onChange={({ target }) => set({ title: target.value })}
            />
          </div>
          <div className={styles.field} data-changed={differs.description || undefined}>
            <TextArea
              id={`${id}-description`}
              label="Açıklama"
              value={form.description}
              describedBy={errors.description && `${id}-description-error`}
              onChange={(description) => set({ description })}
            />
            {errors.description && <FieldError id={`${id}-description-error`}>{errors.description}</FieldError>}
          </div>
          <div className={styles.field} data-changed={differs.kind || undefined}>
            <label htmlFor={`${id}-kind`} className="mb-2 block text-ui font-medium">Ürün türü</label>
            <div className="relative">
              <select
                id={`${id}-kind`}
                value={form.kind}
                onChange={({ target }) => set({ kind: target.value as ProductKind })}
                className={cx(styles.select, "block h-12.5 w-full appearance-none rounded-md border bg-card pr-11 pl-12 text-base hover:border-decor pointer-fine:text-md")}
              >
                {productKinds.map((kind) => <option key={kind} value={kind}>{productKindNames[kind]}</option>)}
              </select>
              <KindIcon key={form.kind} className={cx(styles.kind, "size-5")} />
              <ChevronDownIcon className={cx(styles.chevron, "pointer-events-none absolute top-[calc(50%-8px)] right-4 size-4")} />
            </div>
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <div className={styles.field} data-changed={differs.price || undefined}>
              <Input
                label="Fiyat (₺)"
                inputMode="decimal"
                autoComplete="off"
                value={form.price}
                error={errors.price}
                onChange={({ target }) => set({ price: target.value })}
              />
            </div>
            <div className={styles.field} data-changed={differs.stock || undefined}>
              <Input
                label="Stok (adet)"
                inputMode="numeric"
                autoComplete="off"
                value={form.stock}
                error={errors.stock}
                onChange={({ target }) => set({ stock: target.value })}
              />
            </div>
          </div>
          <fieldset
            aria-describedby={errors.marketplaces ? `${id}-places-error` : `${id}-places-hint`}
            className={cx(styles.field, styles.places)}
            data-changed={differs.marketplaces || undefined}
          >
            <legend className="text-ui font-medium">Pazaryerleri</legend>
            <div className="mt-1 grid gap-x-5 sm:grid-cols-3">
              {stores.map(({ marketplace, connected }, index) => (
                <Checkbox
                  key={marketplace}
                  label={marketplaceNames[marketplace]}
                  helperText={connected ? undefined : "Bağlı değil"}
                  checked={form.marketplaces.includes(marketplace)}
                  aria-invalid={index === 0 && errors.marketplaces ? true : undefined}
                  onChange={({ target }) =>
                    set({
                      marketplaces: target.checked
                        ? [...form.marketplaces, marketplace]
                        : form.marketplaces.filter((other) => other !== marketplace),
                    })
                  }
                />
              ))}
            </div>
            {errors.marketplaces && <FieldError id={`${id}-places-error`}>{errors.marketplaces}</FieldError>}
            <p id={`${id}-places-hint`} className="mt-2 text-xs text-muted">
              Seçimin kaydedilir. Vendora pazaryerlerine henüz ilan gönderemiyor, bağlantı hazır olunca kullanılacak.
            </p>
          </fieldset>
          <div className="border-t pt-5">
            <div className="flex flex-wrap items-center gap-3">
              {status === "draft" && (
                <Button size="sm" aria-disabled={Boolean(busy)} onClick={() => send(true)}>
                  <SwapLabel>{busy === "submit" ? "Gönderiliyor…" : "Onaya gönder"}</SwapLabel>
                </Button>
              )}
              <Button type="submit" size="sm" variant={status === "draft" ? "secondary" : "primary"} aria-disabled={Boolean(busy)}>
                <SwapLabel>
                  {busy === "save" ? "Kaydediliyor…" : status === "draft" ? "Taslağı kaydet" : toQueue ? "Değişikliği onaya gönder" : "Kaydet"}
                </SwapLabel>
              </Button>
              {draftId && status === "waiting" && (
                <ButtonLink size="sm" variant="secondary" href={`${panelRoutes.queue}?taslak=${draftId}`}>Onay kuyruğunda aç</ButtonLink>
              )}
              {changed && !busy && <p className={cx(styles.unsaved, "text-xs text-muted")}>Kaydedilmemiş değişiklik var</p>}
            </div>
            <Outcome
              text={outcome && !outcome.failed && changed ? "Son yaptığın değişiklikler henüz kaydedilmedi." : outcome?.text}
              failed={outcome?.failed}
              className="mt-4"
            />
          </div>
          <FocusLine />
        </form>
      </div>
      <div className="mt-4">
        <RemoveListing listing={listing} />
      </div>
    </>
  );
}
