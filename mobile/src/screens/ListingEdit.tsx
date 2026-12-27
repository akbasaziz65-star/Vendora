import { useId, useRef, useState } from "react";
import { AlertIcon, CheckIcon, InfoIcon } from "@/components/marketing/icons";
import { ChevronDownIcon } from "@/components/panel/icons";
import { refusalText } from "@/components/panel/listings/refusals";
import { listingLooks, marketplaceNames, productKindNames } from "@/components/panel/names";
import { priceInput, readPrice } from "@/lib/panel/format";
import { productKinds } from "@/lib/panel/kinds";
import type { ListingDetails, ListingSaved, Marketplace, ProductKind } from "@/lib/panel/types";
import { api } from "~/data";
import { useNav } from "~/nav";
import { useLoad, useShop } from "~/shop";
import { Area, Badge, Button, Card, Empty, Failed, Field, Loading, Note, Screen, useToast } from "~/ui/kit";
import { LeaveGuard } from "./listings/LeaveGuard";
import { Picture } from "./listings/Picture";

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
const whole = (form: Form) => JSON.stringify([shown(form), form.kind, form.stock.trim()]);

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
const statusText: Partial<Record<ListingSaved, string>> = {
  waiting: "Bu ilan onayını bekliyor. Buradaki değişiklik kuyruktaki taslağa da yazılır.",
  approved: "Bu ilanı onayladın, henüz gönderilmedi. Metni, fiyatı ya da pazaryerini değiştirirsen yeniden onayını bekler.",
  live: "Bu ilan yayında. Metin, fiyat ve pazaryeri değişikliği önce onay kuyruğuna gider.",
};

export function ListingEdit({ id }: { id: string }) {
  const nav = useNav();
  const { data, error, loading, reload } = useLoad(async () => ({ listing: await api.listing(id) }));
  const listing = data?.listing;
  const look = listing && listingLooks[listing.status];
  return (
    <Screen title="İlanı düzenle" back action={look && <Badge round tone={look.tone}>{look.label}</Badge>}>
      {listing ? (
        <Editor listing={listing} reload={reload} />
      ) : error ? (
        <Failed retry={() => void reload()} />
      ) : loading ? (
        <Loading />
      ) : (
        <Empty title="Bu ürün bulunamadı" action={<Button onClick={() => nav.go({ name: "listings" })}>İlanlara dön</Button>}>
          Silinmiş olabilir. İlanlar sayfasından tekrar bak.
        </Empty>
      )}
    </Screen>
  );
}

function Editor({ listing, reload }: { listing: ListingDetails; reload: () => Promise<void> }) {
  const { state, reload: reloadShop } = useShop();
  const nav = useNav();
  const id = useId();
  const root = useRef<HTMLFormElement>(null);
  const [form, setForm] = useState(() => formOf(listing));
  const [stored, setStored] = useState(form);
  const [errors, setErrors] = useState<Errors>({});
  const [busy, setBusy] = useState<"save" | "submit">();
  const [outcome, setOutcome] = useState<{ text: string; failed?: boolean }>();
  const changed = whole(form) !== whole(stored);
  const { status, draftId } = listing;
  // A published listing has no draft of its own: a new text goes straight to the queue.
  const toQueue = status === "live" && shown(form) !== shown(stored);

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
    setBusy(submit ? "submit" : "save");
    const answer = await api.saveListing(
      listing.id,
      {
        title: sent.title.trim(),
        description: sent.description.trim(),
        kind: sent.kind,
        price: readPrice(sent.price),
        stock: sent.stock.trim() ? Number(sent.stock) : undefined,
        marketplaces: sent.marketplaces,
      },
      submit,
    );
    if ("saved" in answer) {
      setStored(sent);
      setOutcome({ text: savedText[answer.saved] });
    } else setOutcome({ text: refusalText[answer.refused], failed: true });
    await Promise.all([reload(), reloadShop()]);
    setBusy(undefined);
  }

  return (
    <>
      <Picture listing={listing} className="mb-2 h-50 w-full rounded-lg" />
      <p className="mb-4 text-xs text-muted">Fotoğrafı web panelinden değiştirebilirsin.</p>
      <form
        ref={root}
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          void send(false);
        }}
        className="grid gap-5"
      >
        {statusText[status] && <Note icon={InfoIcon}>{statusText[status]}</Note>}
        <Field label="Başlık" maxLength={120} value={form.title} error={errors.title} onChange={({ target }) => set({ title: target.value })} />
        <Area label="Açıklama" rows={6} maxLength={2000} value={form.description} error={errors.description} onChange={({ target }) => set({ description: target.value })} />
        <div>
          <label htmlFor={`${id}-kind`} className="mb-1.5 block text-ui font-medium">Ürün türü</label>
          <div className="relative">
            <select
              id={`${id}-kind`}
              value={form.kind}
              onChange={({ target }) => set({ kind: target.value as ProductKind })}
              className="h-12.5 w-full appearance-none rounded-md border border-line bg-card pr-11 pl-4 text-base"
            >
              {productKinds.map((kind) => <option key={kind} value={kind}>{productKindNames[kind]}</option>)}
            </select>
            <ChevronDownIcon className="pointer-events-none absolute top-1/2 right-4 size-4 -translate-y-1/2" />
          </div>
        </div>
        <div className="grid grid-cols-2 items-start gap-3">
          <Field label="Fiyat (₺)" inputMode="decimal" autoComplete="off" value={form.price} error={errors.price} onChange={({ target }) => set({ price: target.value })} />
          <Field label="Stok (adet)" inputMode="numeric" autoComplete="off" value={form.stock} error={errors.stock} onChange={({ target }) => set({ stock: target.value })} />
        </div>
        <fieldset aria-describedby={`${id}-places`}>
          <legend className="mb-1.5 text-ui font-medium">Pazaryerleri</legend>
          <div className="divide-y divide-line rounded-md border border-line bg-card px-4">
            {state.stores.map(({ marketplace, connected }, index) => (
              <label key={marketplace} className="flex min-h-12.5 items-center gap-3 text-sm">
                <input
                  type="checkbox"
                  className="size-5 shrink-0"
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
                <span className="flex-1">{marketplaceNames[marketplace]}</span>
                {!connected && <span className="text-xs text-muted">Bağlı değil</span>}
              </label>
            ))}
          </div>
          {errors.marketplaces && <p role="alert" className="mt-1.5 text-xs text-danger-ink">{errors.marketplaces}</p>}
          <p id={`${id}-places`} className="mt-1.5 text-xs text-muted">
            Seçimin kaydedilir. Vendora pazaryerlerine henüz ilan gönderemiyor, bağlantı hazır olunca kullanılacak.
          </p>
        </fieldset>

        <div className="grid gap-2">
          <div role="status" className="mb-1 empty:hidden">
            {outcome ? (
              <Note tone={outcome.failed ? "danger" : "info"} icon={outcome.failed ? AlertIcon : CheckIcon}>{outcome.text}</Note>
            ) : changed && !busy ? (
              <p className="text-center text-xs text-muted">Kaydedilmemiş değişiklik var</p>
            ) : null}
          </div>
          {status === "draft" && (
            <Button wide busy={busy === "submit"} disabled={Boolean(busy)} onClick={() => void send(true)}>
              {busy === "submit" ? "Gönderiliyor…" : "Onaya gönder"}
            </Button>
          )}
          <Button type="submit" wide look={status === "draft" ? "secondary" : "primary"} busy={busy === "save"} disabled={Boolean(busy)}>
            {busy === "save" ? "Kaydediliyor…" : status === "draft" ? "Taslağı kaydet" : toQueue ? "Değişikliği onaya gönder" : "Kaydet"}
          </Button>
          {draftId && status === "waiting" && (
            <Button wide look="secondary" disabled={changed || Boolean(busy)} onClick={() => nav.go({ name: "queue", draft: draftId })}>Onay kuyruğunda aç</Button>
          )}
        </div>
      </form>
      <Remove listing={listing} />
      <LeaveGuard unsaved={changed} />
    </>
  );
}

/** Asks once more, because nothing brings the product back. */
function Remove({ listing: { id, published } }: { listing: ListingDetails }) {
  const { reload } = useShop();
  const nav = useNav();
  const toast = useToast();
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();

  async function remove() {
    setBusy(true);
    const result = await api.removeListing(id);
    if (result === "removed") {
      toast("Ürün Vendora’dan kaldırıldı.");
      nav.go({ name: "listings" });
      return reload();
    }
    setBusy(false);
    setAsking(false);
    setError(refusalText[result]);
  }

  return (
    <Card className="mt-6">
      <h2 className="font-semibold">Ürünü kaldır</h2>
      <p className="mt-1 text-ui text-body">
        Ürün, fotoğrafı ve onay bekleyen ilanı Vendora’dan silinir. Geçmiş siparişlerin ve müşteri soruların kalır.
        {published && " Pazaryerindeki ilan kapanmaz, onu pazaryerinden kapatman gerekir."}
      </p>
      {asking ? (
        <>
          <p className="mt-4 text-sm font-medium">Bu ürün geri getirilemez. Silinsin mi?</p>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <Button size="sm" look="secondary" disabled={busy} onClick={() => setAsking(false)}>Vazgeç</Button>
            <Button size="sm" look="danger" busy={busy} onClick={() => void remove()}>{busy ? "Siliniyor…" : "Evet, sil"}</Button>
          </div>
        </>
      ) : (
        <Button size="sm" look="danger" wide className="mt-4" onClick={() => { setError(undefined); setAsking(true); }}>Ürünü kaldır</Button>
      )}
      {error && <div role="alert" className="mt-4"><Note tone="danger" icon={AlertIcon}>{error}</Note></div>}
    </Card>
  );
}
