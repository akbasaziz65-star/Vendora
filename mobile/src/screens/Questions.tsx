import { useState } from "react";
import { marketplaceNames } from "@/components/panel/names";
import { elapsed } from "@/lib/panel/format";
import { useShop } from "~/shop";
import { Avatar, Chips, Empty, Screen } from "~/ui/kit";
import { ReviewSheet } from "./queue/ReviewSheet";
import { UndoBar } from "./queue/UndoBar";
import { isAnswer, useReview } from "./queue/useReview";

export function Questions() {
  const { state } = useShop();
  const review = useReview();
  const [view, setView] = useState<"waiting" | "done">("waiting");
  const waiting = review.waiting.filter(isAnswer);
  const done = review.approved.filter(isAnswer);
  const rows = view === "waiting" ? waiting : done;
  const { opened } = review;

  return (
    <>
      <Screen title="Sorular" subtitle="Pazaryerlerinden gelen müşteri soruları.">
        <Chips
          label="Soruların durumu"
          value={view}
          choose={setView}
          options={[
            { value: "waiting", label: "Cevap bekliyor", count: waiting.length },
            // Not "Gönderilen" as in the design: an approved answer still waits for the marketplace.
            { value: "done", label: "Onaylanan", count: done.length },
          ]}
        />
        {rows.length ? (
          <ul aria-label="Sorular" className="grid gap-2.5">
            {rows.map((row, index) => (
              <li key={row.id}>
                <button type="button" onClick={() => review.open(row.id)} className="press flex w-full items-start gap-3 rounded-lg bg-card p-3.5 text-left [--press-scale:0.99]">
                  <Avatar name={row.customer} index={index} />
                  <span className="min-w-0 flex-1">
                    <span className="flex items-baseline justify-between gap-3">
                      <span className="truncate text-sm leading-snug font-semibold">{row.customer}</span>
                      <span className="shrink-0 text-xs text-muted">{elapsed(row.receivedAt, state.now)}</span>
                    </span>
                    <span className="mt-0.5 block text-xs text-muted">
                      {marketplaceNames[row.marketplace]}
                      {view === "done" && (row.sent ? " · Gönderildi" : " · Onaylandı, gönderilmedi")}
                    </span>
                    <span className="mt-0.5 line-clamp-2 text-ui leading-snug">{row.question}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <Empty title={view === "waiting" ? "Cevap bekleyen soru yok" : "Onayladığın cevap yok"}>
            {view === "waiting"
              ? "Pazaryerlerinden yeni bir soru geldiğinde ajanın cevabı burada onayını bekler."
              : "Onayladığın cevaplar burada listelenir."}
          </Empty>
        )}
      </Screen>
      <UndoBar last={review.last} undo={() => void review.undo()} forget={review.forget} />
      {opened && (
        <ReviewSheet key={opened.id} draft={opened} index={Math.max(0, rows.findIndex(({ id }) => id === opened.id))} close={review.close} decide={review.decide} />
      )}
    </>
  );
}
