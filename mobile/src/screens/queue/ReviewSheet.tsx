import { useEffect, useRef, useState } from "react";
import { AlertIcon, BoxIcon, CheckIcon } from "@/components/marketing/icons";
import { approvedText, marketplaceNames } from "@/components/panel/names";
import { draftProblem } from "@/components/panel/queue/draftRules";
import { ago, priceInput, priceText, readPrice } from "@/lib/panel/format";
import type { Draft, ListingDraft, Tone } from "@/lib/panel/types";
import { refusalText } from "@/components/panel/listings/refusals";
import { api } from "~/data";
import { useNav } from "~/nav";
import { useShop } from "~/shop";
import { Area, Avatar, Badge, Button, Field, Note, Segments, Sheet } from "~/ui/kit";
import { isAnswer, type Decision } from "./useReview";

const tones = [{ value: "friendly", label: "Samimi" }, { value: "formal", label: "Resmi" }] as const;

/** One draft: read, change, approve or reject. An approved one can only be read. */
export function ReviewSheet({ draft, index, close, decide }: {
  draft: Draft;
  /** Place in the list, for the colour of the initials. */
  index?: number;
  close: () => void;
  decide: (decision: Decision) => Promise<string | undefined>;
}) {
  const { state, reload } = useShop();
  const nav = useNav();
  const [tone, setTone] = useState<Tone>(draft.approvedTone ?? state.settings.tone);
  /** The changed copy while the seller edits. The price stays as typed. */
  const [edited, setEdited] = useState<{ draft: Draft; price: string }>();
  const [busy, setBusy] = useState<"save" | "approved" | "rejected">();
  const [problem, setProblem] = useState<string>();
  const [saved, setSaved] = useState(false);
  const waiting = draft.decision === "pending";
  const answer = isAnswer(draft);

  const price = draft.type === "listing" ? priceInput(draft.price) : "";
  const changed = edited && (edited.price !== price || JSON.stringify(edited.draft) !== JSON.stringify(draft));

  function leave() {
    if (busy) return;
    if (changed) return setProblem("Kaydetmediğin değişiklik var. Önce kaydet ya da vazgeç.");
    if (edited) stopEditing();
    else close();
  }
  function stopEditing() {
    setEdited(undefined);
    setProblem(undefined);
  }

  async function save() {
    if (!edited || busy) return;
    const next: Draft = edited.draft.type === "listing" ? { ...edited.draft, price: readPrice(edited.price) } : edited.draft;
    const missing = draftProblem(next, tone)?.message;
    setProblem(missing);
    if (missing) return;
    setBusy("save");
    const done = await api.editDraft(next);
    await reload();
    setBusy(undefined);
    // The text stays in the fields, so nothing typed is lost.
    if (!done) return setProblem(refusalText.failed);
    stopEditing();
    setSaved(true);
  }

  async function send(decision: "approved" | "rejected") {
    if (busy) return;
    const missing = decision === "approved" ? draftProblem(draft, tone)?.message : undefined;
    setProblem(missing);
    setSaved(false);
    if (missing) return;
    setBusy(decision);
    const text = decision === "approved" ? approvedText : "Taslak reddedildi, kuyruktan çıktı.";
    const failure = await decide({ ids: [draft.id], decision, tone, text });
    setBusy(undefined);
    setProblem(failure);
  }

  const status = draft.sent
    ? <Badge round tone="success">Gönderildi</Badge>
    : <Badge round tone="info">Onaylandı, gönderilmedi</Badge>;

  return (
    <Sheet open close={leave} title={answer ? (waiting ? "Cevap taslağı" : "Onayladığın cevap") : waiting ? "İlan taslağı" : "Onayladığın ilan"}>
      {answer ? (
        <>
          <div className="flex items-center gap-3">
            <Avatar name={draft.customer} index={index} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold">{draft.customer}</p>
              <p className="text-xs text-muted">{marketplaceNames[draft.marketplace]} · {ago(draft.receivedAt, state.now)}</p>
            </div>
            {!waiting && status}
          </div>
          <p className="mt-3 mr-6 rounded-lg rounded-tl-sm bg-card px-4 py-3 text-sm whitespace-pre-line">{draft.question}</p>
          {draft.product && (
            <p className="mt-3 flex items-center gap-2 text-ui text-body">
              <BoxIcon className="size-4" />
              <span>
                {draft.product.name}
                {draft.product.stock !== undefined && ` · Stok: ${draft.product.stock} adet`}
              </span>
            </p>
          )}
        </>
      ) : (
        <div className="flex items-center justify-between gap-3">
          <p className="text-xs text-muted">İlan {ago(draft.receivedAt, state.now)} hazırlandı</p>
          {!waiting && status}
        </div>
      )}

      {draft.warning && waiting && <div className="mt-4"><Note tone="warning" icon={AlertIcon}>{draft.warning}</Note></div>}

      {edited ? (
        <form
          className="mt-5 grid gap-4"
          noValidate
          onSubmit={(event) => {
            event.preventDefault();
            void save();
          }}
        >
          <Fields draft={edited.draft} price={edited.price} tone={tone} change={(values) => setEdited({ ...edited, ...values })} />
          <Problem text={problem} />
          <div className="grid gap-2">
            <Button type="submit" wide busy={busy === "save"}>Değişikliği kaydet</Button>
            <Button look="secondary" wide disabled={Boolean(busy)} onClick={stopEditing}>Vazgeç</Button>
          </div>
        </form>
      ) : (
        <>
          <h3 className="mt-5 mb-2 text-ui font-medium text-info-ink">{answer ? (waiting ? "Ajanın taslağı" : "Gidecek cevap") : "İlan metni"}</h3>
          {answer && waiting && (
            <div className="mb-3">
              <Segments label="Cevap tonu" value={tone} choose={(value) => { setTone(value); setProblem(undefined); }} options={tones} disabled={Boolean(busy)} />
            </div>
          )}
          {answer ? (
            <p className="rounded-lg bg-accent-soft px-4 py-4 text-sm whitespace-pre-line">
              {draft.answers[tone].trim() || <span className="text-muted">Bu tonda cevap yok. “Düzenle” ile yazabilirsin.</span>}
            </p>
          ) : (
            <ListingText draft={draft} />
          )}
          <div role="status" className="mt-4 empty:mt-0">
            {saved && <Note icon={CheckIcon}>Değişiklik kaydedildi. Onaylamadan gönderilmez.</Note>}
          </div>
          <div className="mt-4 empty:mt-0"><Problem text={problem} /></div>
          {waiting ? (
            <div className="mt-4 grid grid-cols-2 gap-2">
              <Button wide icon={CheckIcon} className="col-span-2" busy={busy === "approved"} disabled={Boolean(busy)} onClick={() => void send("approved")}>Onayla</Button>
              <Button look="secondary" size="sm" disabled={Boolean(busy)} onClick={() => { setProblem(undefined); setSaved(false); setEdited({ draft, price }); }}>Düzenle</Button>
              <Button look="danger" size="sm" busy={busy === "rejected"} disabled={Boolean(busy)} onClick={() => void send("rejected")}>Reddet</Button>
              {!answer && (
                <Button look="secondary" size="sm" className="col-span-2" disabled={Boolean(busy)} onClick={() => nav.go({ name: "listing", id: draft.productId })}>
                  Stok ve pazaryeri
                </Button>
              )}
            </div>
          ) : (
            <>
              {!draft.sent && <p className="mt-3 text-xs text-muted">{approvedText}</p>}
              {!answer && !draft.sent && (
                <Button look="secondary" wide className="mt-4" onClick={() => nav.go({ name: "listing", id: draft.productId })}>İlanı düzenle</Button>
              )}
            </>
          )}
        </>
      )}
    </Sheet>
  );
}

/** Comes into sight by itself, because the sheet scrolls. */
function Problem({ text }: { text?: string }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (text) box.current?.scrollIntoView({ block: "nearest" });
  }, [text]);
  return text ? <div ref={box} role="alert"><Note tone="danger" icon={AlertIcon}>{text}</Note></div> : null;
}

function ListingText({ draft }: { draft: ListingDraft }) {
  return (
    <div className="rounded-lg bg-accent-soft px-4 py-4">
      <p className="font-medium leading-snug">{draft.title}</p>
      <p className="mt-2 text-sm whitespace-pre-line text-body">{draft.description}</p>
      <p className="mt-3 flex flex-wrap items-center gap-2">
        <span className="mr-1 font-semibold">{draft.price ? priceText(draft.price) : "Fiyat yok"}</span>
        {draft.marketplaces.map((marketplace) => (
          <span key={marketplace} className="rounded-full bg-card px-3 py-1 text-2xs">{marketplaceNames[marketplace]}</span>
        ))}
      </p>
    </div>
  );
}

function Fields({ draft, price, tone, change }: {
  draft: Draft;
  price: string;
  tone: Tone;
  change: (values: { draft?: Draft; price?: string }) => void;
}) {
  if (draft.type === "answer") {
    return (
      <Area
        label={`Cevap (${tone === "friendly" ? "samimi" : "resmi"})`}
        rows={7}
        maxLength={2000}
        value={draft.answers[tone]}
        onChange={({ target }) => change({ draft: { ...draft, answers: { ...draft.answers, [tone]: target.value } } })}
      />
    );
  }
  return (
    <>
      <Field label="Başlık" maxLength={120} value={draft.title} onChange={({ target }) => change({ draft: { ...draft, title: target.value } })} />
      <Area label="Açıklama" rows={7} maxLength={2000} value={draft.description} onChange={({ target }) => change({ draft: { ...draft, description: target.value } })} />
      <Field label="Fiyat (₺)" inputMode="decimal" autoComplete="off" value={price} onChange={({ target }) => change({ price: target.value })} />
    </>
  );
}
