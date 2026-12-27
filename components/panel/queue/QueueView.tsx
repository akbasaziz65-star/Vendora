"use client";

import { useRef, useState } from "react";
import { CameraIcon, ChatIcon, CheckIcon, InfoIcon } from "@/components/marketing/icons";
import { Button, ButtonLink } from "@/components/ui/Button";
import { cx } from "@/lib/cx";
import { ago } from "@/lib/panel/format";
import type { Draft } from "@/lib/panel/types";
import { ChoiceBar } from "../ChoiceBar";
import { DoubleCheckIcon } from "../icons";
import { marketplaceNames } from "../names";
import { panelRoutes } from "../navigation";
import { EmptyState, Note, Outcome } from "../Notes";
import { Metric } from "../Metric";
import { usePanel } from "../PanelState";
import { useGlide } from "../useGlide";
import { draftTitle } from "./draftRules";
import { DraftText } from "./DraftText";
import styles from "./Review.module.css";
import { ReviewLayout, ReviewRow } from "./ReviewLayout";
import { useMark } from "./useMark";
import { useReview } from "./useReview";

type Filter = "all" | Draft["type"];
const typeNames = { answer: "Cevap taslağı", listing: "İlan taslağı" };

export function QueueView({ first }: { /** Draft to open with. */ first?: string }) {
  const { drafts, approvedToday, now, settings } = usePanel();
  const [filter, setFilter] = useState<Filter>("all");
  const rows = drafts.filter(({ type }) => filter === "all" || type === filter);
  const detail = useRef<HTMLElement>(null);
  const review = useReview(rows, detail, first);
  const { selected, editing } = review;
  const list = useGlide<HTMLUListElement>(rows.map(({ id }) => id));
  useMark(list, detail, selected?.id);
  const count = (type: Draft["type"]) => drafts.filter((draft) => draft.type === type).length;
  const skipped = rows.length - review.eligibleCount;

  const from = (draft: Draft) =>
    draft.type === "answer"
      ? `${draft.customer} · ${marketplaceNames[draft.marketplace]} · ${ago(draft.receivedAt, now)}`
      : `İlan ${ago(draft.receivedAt, now)} hazırlandı`;

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-x-5 gap-y-3">
        <ChoiceBar
          label="Taslak türü"
          value={filter}
          onChange={setFilter}
          choices={[
            { value: "all", label: "Tümü", count: drafts.length },
            { value: "listing", label: "İlanlar", count: count("listing") },
            { value: "answer", label: "Cevaplar", count: count("answer") },
          ]}
        />
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <p className="text-ui text-muted">Bugün onayladığın: <Metric value={String(approvedToday)} /></p>
          <Button size="sm" leadingIcon={<DoubleCheckIcon />} disabled={editing || !review.eligibleCount} onClick={review.approveAll} className={styles.all}>
            {review.eligibleCount ? `Hazır olanları onayla (${review.eligibleCount})` : "Hazır olanları onayla"}
          </Button>
        </div>
      </div>
      {skipped > 0 && (
        <p className="mt-3 text-ui text-body">Eksik bilgisi veya uyarısı olan {skipped} taslağı ayrı incele.</p>
      )}
      <Outcome text={review.outcome?.text} failed={review.outcome?.failed} onUndo={review.undo} className="mt-5" />

      <ReviewLayout
        list={
          <ul
            ref={list}
            aria-label="Taslaklar"
            aria-hidden={!rows.length || undefined}
            data-cascade=""
            // Without rows it takes no room, but the last one can still be seen off.
            className={rows.length ? "relative grid gap-2" : "absolute"}
          >
            {rows.map((draft) => (
              <ReviewRow key={draft.id} id={draft.id} selected={draft === selected} onSelect={() => review.select(draft.id)}>
                <span
                  aria-hidden="true"
                  className={cx(
                    "grid size-10 shrink-0 place-items-center rounded-md",
                    draft.type === "answer" ? "bg-dark text-white" : "bg-accent text-ink",
                  )}
                >
                  {draft.type === "answer" ? <ChatIcon className="size-4" /> : <CameraIcon className="size-4" />}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-2xs font-medium tracking-wider text-muted uppercase">{typeNames[draft.type]}</span>
                  <span className="line-clamp-2 text-sm leading-snug font-medium">{draftTitle(draft)}</span>
                  <span className="mt-1 block text-xs text-muted">{from(draft)}</span>
                </span>
                {draft.warning && (
                  <span className={cx(styles.unsure, "mt-1 size-2.5 shrink-0 rounded-full bg-warning-ink")}>
                    <span className="sr-only">Ajan emin değil</span>
                  </span>
                )}
              </ReviewRow>
            ))}
          </ul>
        }
      >
        <section
          ref={detail}
          tabIndex={-1}
          aria-label="Seçili taslak"
          className={cx("scroll-mt-4 rounded-xl", selected ? "bg-card p-5 md:p-6 lg:sticky lg:top-4" : "lg:col-span-2")}
        >
          {selected ? (
            <>
              <div key={selected.id} className={styles.detail}>
                <p className="flex flex-wrap items-center gap-3 text-ui text-muted">
                  <span className="rounded-full bg-dark px-3 py-1 text-xs font-medium text-white">{typeNames[selected.type]}</span>
                  {from(selected)}
                </p>
                {selected.type === "answer" && (
                  <div className={cx(styles.asked, "mt-4 mr-6 rounded-lg rounded-bl-sm bg-fill px-4 py-3 md:mr-12")}>
                    <p className="text-xs text-muted">{selected.customer} · {marketplaceNames[selected.marketplace]}</p>
                    <p className="mt-1 text-sm">{selected.question}</p>
                  </div>
                )}
                <div className={cx(styles.drafted, "mt-4", selected.type === "answer" && !editing && "ml-6 md:ml-12")}>
                  <h2 className="mb-2 text-ui font-medium text-info-ink">{selected.type === "answer" ? "Ajanın taslağı" : "İlan metni"}</h2>
                  <DraftText
                    draft={selected}
                    tone={settings.tone}
                    editing={editing}
                    onSave={review.save}
                    onCancel={() => review.setEditing(false)}
                  />
                </div>
                {selected.type === "answer" && selected.product && (
                  <p className="mt-4 flex items-center gap-2 text-ui text-body">
                    <InfoIcon className="size-4" />
                    Ürün: {selected.product.name}
                    {selected.product.stock !== undefined && ` · Stok: ${selected.product.stock} adet`}
                  </p>
                )}
                {selected.warning && <Note look="warning" className="mt-4">{selected.warning}</Note>}
              </div>
              {!editing && (
                <div className={cx(styles.actions, "mt-5 flex flex-wrap items-center gap-3 border-t pt-4")}>
                  <Button size="sm" variant="secondary" onClick={() => review.setEditing(true)}>Düzenle</Button>
                  {selected.type === "listing" && (
                    <ButtonLink size="sm" variant="secondary" href={`${panelRoutes.listings}/${selected.productId}`}>
                      Fotoğraf ve pazaryeri
                    </ButtonLink>
                  )}
                  <Button size="sm" variant="destructive" onClick={() => review.reject(selected)}>Reddet</Button>
                  <Button size="sm" leadingIcon={<CheckIcon />} onClick={() => review.approve(selected, settings.tone)} className="ml-auto">
                    Onayla
                  </Button>
                </div>
              )}
            </>
          ) : (
            <EmptyState scene="queue" title="Bekleyen taslak yok">
              Ajan yeni bir ilan ya da cevap hazırladığında burada görünür. Sen izin vermedikçe hiçbir şey yayınlanmaz.
            </EmptyState>
          )}
        </section>
      </ReviewLayout>
    </>
  );
}
