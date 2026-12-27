"use client";

import { useRef, useState } from "react";
import type { CSSProperties } from "react";
import { BoxIcon, CheckIcon } from "@/components/marketing/icons";
import { Button } from "@/components/ui/Button";
import { cx } from "@/lib/cx";
import { ago, elapsed } from "@/lib/panel/format";
import type { AnswerDraft, Tone } from "@/lib/panel/types";
import { Avatar } from "../Avatar";
import { ChoiceBar, tones } from "../ChoiceBar";
import { marketplaceNames } from "../names";
import { EmptyState, Note, Outcome } from "../Notes";
import { usePanel } from "../PanelState";
import { StatusBadge } from "../StatusBadge";
import { useGlide } from "../useGlide";
import { DraftText } from "./DraftText";
import styles from "./Review.module.css";
import { ReviewLayout, ReviewRow } from "./ReviewLayout";
import { useMark } from "./useMark";
import { useReview } from "./useReview";

const isAnswer = (draft: { type: string }): draft is AnswerDraft => draft.type === "answer";

export function QuestionsView() {
  const { drafts, approved, now, settings } = usePanel();
  const [view, setView] = useState<"waiting" | "done">("waiting");
  const [tone, setTone] = useState<Tone>(settings.tone);
  const waiting = drafts.filter(isAnswer);
  const detail = useRef<HTMLElement>(null);
  const review = useReview(waiting, detail);
  const [doneId, setDoneId] = useState<string>();

  const done = approved.filter(isAnswer);
  const atWaiting = view === "waiting";
  const rows = atWaiting ? waiting : done;
  const list = useGlide<HTMLUListElement>(rows.map(({ id }) => id));
  const draft = atWaiting ? (review.selected as AnswerDraft | undefined) : undefined;
  const answered = atWaiting ? undefined : (done.find(({ id }) => id === doneId) ?? done.at(0));
  const shown = draft ?? answered;
  const product = shown?.product?.name;
  useMark(list, detail, shown?.id);

  return (
    <>
      <ChoiceBar
        label="Soruların durumu"
        value={view}
        onChange={setView}
        choices={[
          { value: "waiting", label: "Cevap bekliyor", count: waiting.length },
          { value: "done", label: "Onaylanan", count: done.length },
        ]}
      />
      <Outcome text={atWaiting ? review.outcome?.text : undefined} failed={review.outcome?.failed} onUndo={review.undo} className="mt-5" />

      <ReviewLayout
        list={
          <ul
            ref={list}
            aria-label="Sorular"
            aria-hidden={!rows.length || undefined}
            data-cascade=""
            // Without rows it takes no room, but the last one can still be seen off.
            className={rows.length ? "relative grid gap-2" : "absolute"}
          >
            {rows.map((row, index) => (
              <ReviewRow
                key={row.id}
                id={row.id}
                selected={row.id === shown?.id}
                onSelect={() => (atWaiting ? review.select(row.id) : setDoneId(row.id))}
              >
                <Avatar name={row.customer} index={index} />
                <span className="min-w-0 flex-1">
                  <span className="flex items-baseline justify-between gap-3">
                    <span className="text-sm font-semibold">{row.customer}</span>
                    <span className="shrink-0 text-xs text-muted">{elapsed(row.receivedAt, now)}</span>
                  </span>
                  <span className="block text-xs text-muted">{marketplaceNames[row.marketplace]}</span>
                  <span className="mt-1 line-clamp-2 text-ui">{row.question}</span>
                </span>
              </ReviewRow>
            ))}
          </ul>
        }
      >
        <section
          ref={detail}
          tabIndex={-1}
          aria-label="Seçili soru"
          className={cx("scroll-mt-4 rounded-xl", shown ? "bg-card p-5 md:p-6 lg:sticky lg:top-4" : "lg:col-span-2")}
        >
          {shown ? (
            <>
              <div key={shown.id} className={styles.detail}>
                <div className="flex flex-wrap items-center gap-3">
                  <Avatar name={shown.customer} index={rows.findIndex(({ id }) => id === shown.id)} className="size-12 text-sm" />
                  <div className="min-w-0 flex-1">
                    <h2 className="leading-snug font-semibold">{shown.customer}</h2>
                    <p className="text-ui text-muted">{marketplaceNames[shown.marketplace]} · {ago(shown.receivedAt, now)}</p>
                  </div>
                  {answered ? (
                    <StatusBadge tone={answered.sent ? "success" : "info"}>
                      {answered.sent ? "Gönderildi" : "Onaylandı, gönderilmedi"}
                    </StatusBadge>
                  ) : (
                    <StatusBadge tone="warning">Cevap bekliyor</StatusBadge>
                  )}
                </div>
                {product && (
                  <p className="mt-4 inline-flex items-center gap-2 rounded-full bg-fill px-4 py-1.5 text-xs">
                    <BoxIcon className="size-4" />
                    {product}
                  </p>
                )}
                <p className={cx(styles.asked, "mt-4 mr-6 rounded-lg rounded-bl-sm bg-fill px-4 py-3 text-sm md:mr-12")}>{shown.question}</p>
                <div className="mt-4 mb-3 flex min-h-13 flex-wrap items-center justify-between gap-3">
                  <h3 className="text-ui font-medium text-info-ink">{answered ? "Onayladığın cevap" : "Ajanın taslağı"}</h3>
                  {draft && !review.editing && (
                    <ChoiceBar look="setting" label="Cevap tonu" value={tone} onChange={setTone} choices={tones} />
                  )}
                </div>
                {draft ? (
                  <div>
                    <div key={tone} style={{ "--side": tone === "formal" ? 1 : -1 } as CSSProperties} className={styles.tone}>
                      <DraftText
                        draft={draft}
                        tone={tone}
                        editing={review.editing}
                        onSave={review.save}
                        onCancel={() => review.setEditing(false)}
                      />
                    </div>
                  </div>
                ) : (
                  <p className="rounded-lg bg-accent-soft px-4 py-4 text-sm">{answered?.answers[answered.approvedTone ?? settings.tone]}</p>
                )}
                {draft?.warning && <Note look="warning" className="mt-4">{draft.warning}</Note>}
              </div>
              {draft && !review.editing && (
                <div className={cx(styles.actions, "mt-5 flex flex-wrap items-center justify-between gap-3")}>
                  <Button size="sm" variant="secondary" onClick={() => review.setEditing(true)}>Düzenle</Button>
                  <Button size="sm" leadingIcon={<CheckIcon />} onClick={() => review.approve(draft, tone)}>Onayla</Button>
                </div>
              )}
            </>
          ) : (
            <EmptyState key={view} scene={atWaiting ? "questions" : "queue"} title={atWaiting ? "Cevap bekleyen soru yok" : "Onayladığın cevap yok"}>
              {atWaiting
                ? "Pazaryerlerinden yeni bir soru geldiğinde ajanın cevabı burada onayını bekler."
                : "Onayladığın cevaplar burada listelenir."}
            </EmptyState>
          )}
        </section>
      </ReviewLayout>
    </>
  );
}
