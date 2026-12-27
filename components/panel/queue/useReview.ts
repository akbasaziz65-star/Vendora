import { useState } from "react";
import type { RefObject } from "react";
import type { Draft, Tone } from "@/lib/panel/types";
import { approvedText } from "../names";
import { usePanel } from "../PanelState";
import { announce } from "../useGlide";
import { draftProblem } from "./draftRules";

const failedText = "İşlem doğrulanamadı. Tekrar denemeden önce kuyruktaki güncel durumu kontrol et.";

/** Selecting, editing and deciding, the same on the queue and the questions. */
export function useReview(rows: readonly Draft[], detail: RefObject<HTMLElement | null>, first?: string) {
  const { decide, edit, settings } = usePanel();
  const [selectedId, setSelectedId] = useState(first);
  const [editing, setEditing] = useState(false);
  const [outcome, setOutcome] = useState<{ text: string; ids?: readonly string[]; failed?: boolean }>();
  const selected = rows.find(({ id }) => id === selectedId) ?? rows[0];
  const eligible = rows.filter((draft) => !draft.warning && !draftProblem(draft, settings.tone));

  function select(id: string) {
    setSelectedId(id);
    setEditing(false);
    setOutcome(undefined);
    // One column: the text is under the list, so go there.
    if (matchMedia("(width < 64rem)").matches) requestAnimationFrame(() => detail.current?.scrollIntoView({ block: "start" }));
  }

  /** The next row takes the place of the decided one. */
  async function finish(ids: readonly string[], decision: "approved" | "rejected", text: string, tone = settings.tone) {
    const left = rows.filter(({ id }) => !ids.includes(id));
    const place = rows.findIndex(({ id }) => id === selected?.id);
    const next = rows.slice(place).find(({ id }) => !ids.includes(id)) ?? left.at(-1);
    announce(decision);
    const saved = decide(ids, decision, tone);
    setSelectedId(next?.id);
    setEditing(false);
    setOutcome(undefined);
    // The pressed button may be gone; the reader goes on from the text.
    detail.current?.focus({ preventScroll: true });
    setOutcome((await saved) ? { text, ids } : { text: failedText, failed: true });
  }

  return {
    selected,
    select,
    editing,
    setEditing,
    outcome,
    approve(draft: Draft, tone: Tone) {
      const problem = draftProblem(draft, tone);
      if (problem) setOutcome({ text: problem.message, failed: true });
      else finish([draft.id], "approved", approvedText, tone);
    },
    reject: (draft: Draft) => finish([draft.id], "rejected", "Taslak reddedildi, kuyruktan çıktı."),
    eligibleCount: eligible.length,
    approveAll() {
      if (editing || !eligible.length) return;
      const sure = eligible.map(({ id }) => id);
      const left = rows.length - sure.length;
      finish(
        sure,
        "approved",
        `${sure.length} taslak onaylandı, pazaryeri bağlantısı hazır olunca gönderilecek.` +
          (left ? ` Eksik bilgisi veya uyarısı olan ${left} taslak kuyrukta kaldı.` : ""),
      );
    },
    async save(draft: Draft) {
      const saved = edit(draft);
      setEditing(false);
      setOutcome(undefined);
      detail.current?.focus({ preventScroll: true });
      setOutcome((await saved) ? { text: "Değişiklik kaydedildi. Onaylamadan gönderilmez." } : { text: failedText, failed: true });
    },
    undo: outcome?.ids
      ? async () => {
          announce("restored");
          const saved = decide(outcome.ids!, "pending", settings.tone);
          setSelectedId(outcome.ids![0]);
          setOutcome(undefined);
          detail.current?.focus({ preventScroll: true });
          setOutcome((await saved) ? { text: "Geri alındı, taslak yine onayını bekliyor." } : { text: failedText, failed: true });
        }
      : undefined,
  };
}
