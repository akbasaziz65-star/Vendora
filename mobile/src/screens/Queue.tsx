import { useState } from "react";
import { CameraIcon, ChatIcon } from "@/components/marketing/icons";
import { DoubleCheckIcon } from "@/components/panel/icons";
import { marketplaceNames } from "@/components/panel/names";
import { draftProblem, draftTitle } from "@/components/panel/queue/draftRules";
import { ago, dayKey } from "@/lib/panel/format";
import type { Draft } from "@/lib/panel/types";
import { useShop } from "~/shop";
import { Button, Chips, Empty, IconBox, Screen } from "~/ui/kit";
import { ReviewSheet } from "./queue/ReviewSheet";
import { UndoBar } from "./queue/UndoBar";
import { useReview } from "./queue/useReview";

type Filter = "all" | Draft["type"];
const typeNames = { answer: "Cevap taslağı", listing: "İlan taslağı" };

export function Queue({ draft: first }: { /** Draft to open with. */ draft?: string }) {
  const { state } = useShop();
  const review = useReview(first);
  const [filter, setFilter] = useState<Filter>("all");
  const [busy, setBusy] = useState(false);
  const { waiting, approved, opened } = review;
  const rows = waiting.filter(({ type }) => filter === "all" || type === filter);
  const count = (type: Draft["type"]) => waiting.filter((draft) => draft.type === type).length;
  const today = dayKey(state.today);
  const approvedToday = approved.filter(({ decidedAt }) => decidedAt && dayKey(decidedAt) === today).length;
  // What is incomplete or uncertain always stays for the seller, as on the site.
  const sure = rows.filter((draft) => !draft.warning && !draftProblem(draft, state.settings.tone)).map(({ id }) => id);

  async function approveAll() {
    if (busy) return;
    const left = rows.length - sure.length;
    setBusy(true);
    const failure = await review.decide({
      ids: sure,
      decision: "approved",
      tone: state.settings.tone,
      text:
        `${sure.length} taslak onaylandı, pazaryeri bağlantısı hazır olunca gönderilecek.` +
        (left ? ` Eksik bilgisi veya uyarısı olan ${left} taslak kuyrukta kaldı.` : ""),
    });
    setBusy(false);
    if (failure) review.say(failure);
  }

  return (
    <>
      <Screen title="Onay kuyruğu" subtitle="Onaylamadığın hiçbir şey yayınlanmaz.">
        <Chips
          label="Taslak türü"
          value={filter}
          choose={setFilter}
          options={[
            { value: "all", label: "Tümü", count: waiting.length },
            { value: "listing", label: "İlanlar", count: count("listing") },
            { value: "answer", label: "Cevaplar", count: count("answer") },
          ]}
        />
        {rows.length ? (
          <ul aria-label="Taslaklar" className="grid gap-2.5">
            {rows.map((draft) => (
              <li key={draft.id}>
                <button type="button" onClick={() => review.open(draft.id)} className="press flex w-full items-start gap-3 rounded-lg bg-card p-3.5 text-left [--press-scale:0.99]">
                  <IconBox icon={draft.type === "answer" ? ChatIcon : CameraIcon} tone={draft.type === "answer" ? "dark" : "accent"} />
                  <span className="min-w-0 flex-1">
                    <span className="block text-2xs font-medium tracking-wider text-muted uppercase">{typeNames[draft.type]}</span>
                    <span className="mt-0.5 line-clamp-2 text-sm leading-snug font-medium">{draftTitle(draft)}</span>
                    <span className="mt-1 block text-xs text-muted">
                      {draft.type === "answer"
                        ? `${draft.customer} · ${marketplaceNames[draft.marketplace]} · ${ago(draft.receivedAt, state.now)}`
                        : `İlan ${ago(draft.receivedAt, state.now)} hazırlandı`}
                    </span>
                  </span>
                  {draft.warning && (
                    // The orange of the design, as in Progress.
                    <span className="mt-1 size-2.5 shrink-0 rounded-full bg-[#e0954a]">
                      <span className="sr-only">Ajan emin değil</span>
                    </span>
                  )}
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <Empty title="Bekleyen taslak yok">
            Ajan yeni bir ilan ya da cevap hazırladığında burada görünür. Sen izin vermedikçe hiçbir şey yayınlanmaz.
          </Empty>
        )}
        <div className="mt-5 grid gap-3 text-center">
          {sure.length > 1 && (
            <Button look="secondary" size="sm" wide icon={DoubleCheckIcon} busy={busy} onClick={() => void approveAll()}>Görünenlerin hepsini onayla</Button>
          )}
          <p className="text-xs text-muted">
            Bugün onayladığın: {approvedToday}
            {approved.some(({ sent }) => !sent) && ". Onayladığın cevaplar Sorular’da, ilanlar İlanlar’da durur."}
          </p>
        </div>
      </Screen>
      <UndoBar last={review.last} undo={() => void review.undo()} forget={review.forget} />
      {opened && <ReviewSheet key={opened.id} draft={opened} index={rows.indexOf(opened)} close={review.close} decide={review.decide} />}
    </>
  );
}
