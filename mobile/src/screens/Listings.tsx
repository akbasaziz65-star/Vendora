import { useState } from "react";
import { AlertIcon, CameraIcon, CheckIcon } from "@/components/marketing/icons";
import { listingLooks } from "@/components/panel/names";
import { limitOf } from "@/lib/panel/limits";
import { priceText } from "@/lib/panel/format";
import type { Listing, ListingStatus } from "@/lib/panel/types";
import { api } from "~/data";
import { useNav } from "~/nav";
import { useLoad, useShop } from "~/shop";
import { Badge, Button, Card, Chips, Empty, Failed, Loading, Note, Progress, Screen, Sheet } from "~/ui/kit";
import { Picture } from "./listings/Picture";
import { takePhoto } from "./listings/takePhoto";
import { writeReasons } from "./listings/writeReasons";

type Row = Listing & { draftId?: string };
type Outcome = { text: string; failed?: boolean; /** Draft that was just written. */ product?: string };

const readyText = "İlan taslağı onayını bekliyor. Fiyatını ekleyip kontrol et.";

export function Listings() {
  const { state, usage, reload } = useShop();
  const nav = useNav();
  const listings = useLoad(api.listings);
  const [filter, setFilter] = useState<ListingStatus | "all">("all");
  const [choosing, setChoosing] = useState(false);
  const [step, setStep] = useState<"open" | "upload" | "write">();
  /** Product the agent writes about. */
  const [writing, setWriting] = useState<string>();
  const [outcome, setOutcome] = useState<Outcome>();
  const [failures, setFailures] = useState<Record<string, string | undefined>>({});

  // A text on its way to the marketplace shows here as it stands in the queue.
  const all = (listings.data ?? []).map((listing): Row => {
    const draft = state.drafts.find((other) => other.type === "listing" && other.productId === listing.id && !other.sent && other.decision !== "rejected");
    if (draft?.type !== "listing") return listing;
    const status = draft.decision === "approved" ? "approved" : "waiting";
    return { ...listing, title: draft.title, price: draft.price, marketplaces: draft.marketplaces, status, draftId: draft.id };
  });
  const rows = all.filter(({ status }) => filter === "all" || status === filter);
  const count = (status: ListingStatus) => all.filter((listing) => listing.status === status).length;
  const statuses = (["live", "approved", "waiting", "draft"] as const).filter((status) => status !== "approved" || count(status) || filter === status);
  const limit = limitOf(usage.plan, "listings");
  const draftOf = (product?: string) => all.find(({ id }) => id === product)?.draftId;

  const readAgain = () => Promise.all([listings.reload(), reload()]);

  async function write(id: string) {
    setStep("write");
    setWriting(id);
    const result = await api.writeListing(id);
    const reason = result === "done" || result === "written" ? undefined : writeReasons[result];
    setFailures((last) => ({ ...last, [id]: reason }));
    setOutcome(
      reason
        ? { text: reason, failed: true }
        : { text: result === "done" ? readyText : "Bu fotoğrafın ilan taslağı zaten hazır, onayını bekliyor.", product: id },
    );
    await readAgain();
    setWriting(undefined);
    setStep(undefined);
  }

  async function add(from: "camera" | "gallery") {
    if (step) return;
    setChoosing(false);
    setOutcome(undefined);
    setStep("open");
    const taken = await takePhoto(from);
    if (!taken || "problem" in taken) {
      setStep(undefined);
      if (taken) setOutcome({ text: taken.problem, failed: true });
      return;
    }
    setStep("upload");
    const id = await api.addPhoto(taken.photo);
    if (!id) {
      setStep(undefined);
      setOutcome({ text: "Fotoğraf yüklenemedi. Bağlantını kontrol edip tekrar dene. Bir hesapta en fazla 200 fotoğraf durabilir.", failed: true });
      return;
    }
    setFilter("all");
    // The photo stands in the list before the long wait.
    await listings.reload();
    if (state.settings.autoDraft) return write(id);
    setOutcome({ text: "Fotoğraf kaydedildi, taslaklarında duruyor. Hazır olduğunda “İlanı yazdır” düğmesine bas." });
    await reload();
    setStep(undefined);
  }

  return (
    <>
      <Screen title="İlanlar" subtitle="Fotoğrafı yükle, ilanı ajan yazsın.">
        <section aria-labelledby="yeni-urun" className="rounded-lg border-2 border-dashed border-on-dark-muted bg-card p-5">
          <div className="flex items-center gap-3.5">
            <span aria-hidden="true" className="grid size-13 shrink-0 place-items-center rounded-md bg-accent-soft text-info-ink">
              <CameraIcon className="size-5.5" />
            </span>
            <div className="min-w-0">
              <h2 id="yeni-urun" className="text-base leading-snug font-semibold">Yeni ürün mü var?</h2>
              <p className="mt-0.5 text-xs text-body">
                {state.settings.autoDraft ? "Fotoğrafını çek, ilanı ajan yazsın." : "Fotoğrafını çek, ilanı ne zaman yazdıracağını sen seç."}
              </p>
            </div>
          </div>
          <Button wide icon={CameraIcon} busy={Boolean(step)} onClick={() => setChoosing(true)} className="mt-3.5 text-sm!">
            {step === "upload" ? "Yükleniyor…" : step === "write" ? "İlan yazılıyor…" : "Fotoğraf çek ya da seç"}
          </Button>
          <div role="status" className="mt-4 empty:mt-0">
            {step === "write" ? (
              <p className="text-xs text-muted">Bir buçuk dakika sürebilir. Bu sırada başka bir ekrana geçebilirsin.</p>
            ) : outcome && (
              <Note tone={outcome.failed ? "warning" : "info"} icon={outcome.failed ? AlertIcon : CheckIcon}>
                {outcome.text}
                {draftOf(outcome.product) && (
                  <button type="button" onClick={() => nav.go({ name: "queue", draft: draftOf(outcome.product) })} className="-mb-2 flex min-h-11 items-center font-medium underline underline-offset-2">
                    Taslağı aç
                  </button>
                )}
              </Note>
            )}
          </div>
        </section>

        <Card dark className="mt-4.5">
          <div className="mb-2.5 flex items-baseline justify-between text-ui">
            <h2 className="text-on-dark-muted">Bu ayki ilan hakkın</h2>
            <p className="font-semibold">{usage.listings.used} / {limit}</p>
          </div>
          <Progress label="Bu ayki ilan hakkın" value={usage.listings.used} most={limit} tone="accent" onDark />
          {usage.listings.used >= limit && (
            <button type="button" onClick={() => nav.go({ name: "plan" })} className="-mb-3 flex min-h-11 items-center text-xs text-accent underline underline-offset-3">Hakkın doldu, paketi gör</button>
          )}
        </Card>

        <div className="mt-4.5">
          {listings.data && all.length > 0 && (
            <Chips
              label="İlan durumu"
              value={filter}
              choose={setFilter}
              options={[
                { value: "all", label: "Tümü", count: all.length },
                ...statuses.map((status) => ({ value: status, label: listingLooks[status].label, count: count(status) })),
              ]}
            />
          )}
          {!listings.data ? (
            listings.error ? <Failed retry={() => void listings.reload()} /> : <Loading />
          ) : rows.length ? (
            <ul aria-label="İlanlar" className="grid grid-cols-2 gap-3">
              {rows.map((listing) => (
                <ListingCard
                  key={listing.id}
                  listing={listing}
                  writing={writing === listing.id}
                  busy={Boolean(step)}
                  failure={failures[listing.id]}
                  write={() => {
                    setOutcome(undefined);
                    void write(listing.id);
                  }}
                />
              ))}
            </ul>
          ) : (
            <Empty title={all.length ? "Bu durumda ilan yok" : "Henüz ilan yok"}>
              {all.length ? "Başka bir durum seç ya da yeni bir ürün fotoğrafı ekle." : "Eklediğin ilk ürün fotoğrafı burada taslak olarak görünür."}
            </Empty>
          )}
        </div>
      </Screen>

      <Sheet open={choosing} close={() => setChoosing(false)} title="Ürün fotoğrafı">
        <div className="grid gap-2">
          <Button wide icon={CameraIcon} onClick={() => void add("camera")}>Fotoğraf çek</Button>
          <Button wide look="secondary" onClick={() => void add("gallery")}>Galeriden seç</Button>
        </div>
        <p className="mt-4 text-xs text-muted">
          İlan yazılırken fotoğraf dış bir yapay zekâ hizmetine gönderilir ve orada saklanabilir. Yüz, adres ya da kişisel bilgi görünen fotoğraf ekleme.
        </p>
      </Sheet>
    </>
  );
}

function ListingCard({ listing, writing, busy, failure, write }: {
  listing: Row;
  writing: boolean;
  /** Another photo is on its way. */
  busy: boolean;
  failure?: string;
  write: () => void;
}) {
  const nav = useNav();
  const { tone, label } = listingLooks[listing.status];
  const edit = () => nav.go({ name: "listing", id: listing.id });
  const canWrite = listing.status === "draft" && Boolean(listing.photo);
  return (
    <li className="flex flex-col overflow-clip rounded-lg bg-card">
      <button type="button" aria-label={`Düzenle: ${listing.title}`} onClick={edit} className="flex flex-1 flex-col text-left">
        <Picture listing={listing} className="h-37.5 w-full" />
        <span className="flex flex-1 flex-col px-3 pt-3">
          <span className="flex-1 text-ui leading-snug font-medium">{listing.title}</span>
          <span className="mt-2 text-sm font-semibold">{listing.price ? priceText(listing.price) : <span className="font-normal text-muted">Fiyat yok</span>}</span>
          <span className="mt-1.5"><Badge round tone={tone}>{label}</Badge></span>
        </span>
      </button>
      <div className="grid gap-2 p-3 pt-2">
        {canWrite && !writing && failure && <p className="text-2xs text-danger-ink">{failure}</p>}
        {canWrite && (
          <Button size="sm" wide busy={writing} disabled={busy} onClick={write} className="px-2!">
            {writing ? "Yazılıyor…" : failure ? "Yeniden dene" : "İlanı yazdır"}
          </Button>
        )}
        {listing.status === "waiting" ? (
          <Button size="sm" wide onClick={() => nav.go({ name: "queue", draft: listing.draftId })}>Onaya git</Button>
        ) : (
          <Button size="sm" wide look="secondary" onClick={edit}>Düzenle</Button>
        )}
      </div>
    </li>
  );
}
