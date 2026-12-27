import { useState } from "react";
import { failedText } from "@/components/panel/names";
import type { AnswerDraft, Draft, Tone } from "@/lib/panel/types";
import { api } from "~/data";
import { useShop } from "~/shop";

export const isAnswer = (draft: Draft): draft is AnswerDraft => draft.type === "answer";

export type Decision = { ids: readonly string[]; decision: "approved" | "rejected"; tone: Tone; text: string };

/** Opening and deciding drafts, the same on the queue and the questions. */
export function useReview(first?: string) {
  const { state, reload } = useShop();
  const [openId, setOpenId] = useState(first);
  /** Decided ones leave the list before the new state is here. */
  const [decided, setDecided] = useState<readonly string[]>([]);
  const [last, setLast] = useState<{ text: string; /** With them there is a way back. */ ids?: readonly string[] }>();

  const waiting = state.drafts.filter(({ id, decision }) => decision === "pending" && !decided.includes(id));
  const approved = state.drafts.filter(({ decision }) => decision === "approved");

  return {
    waiting,
    approved,
    opened: [...waiting, ...approved].find(({ id }) => id === openId),
    open(id: string) {
      setOpenId(id);
      setLast(undefined);
    },
    close: () => setOpenId(undefined),
    last,
    say: (text: string) => setLast({ text }),
    forget: () => setLast(undefined),

    /** Answers with the reason when nothing was saved. */
    async decide({ ids, decision, tone, text }: Decision) {
      if (!(await api.decideDrafts(ids, decision, tone))) {
        await reload();
        return failedText;
      }
      setDecided((before) => [...before, ...ids]);
      setOpenId(undefined);
      setLast({ ids, text });
      await reload();
      return undefined;
    },
    async undo() {
      const ids = last?.ids;
      if (!ids) return;
      setLast(undefined);
      const saved = await api.decideDrafts(ids, "pending", state.settings.tone);
      if (saved) setDecided((before) => before.filter((id) => !ids.includes(id)));
      await reload();
      setLast({ text: saved ? "Geri alındı, taslak yine onayını bekliyor." : failedText });
    },
  };
}
