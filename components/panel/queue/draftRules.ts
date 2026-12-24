import type { Draft, Tone } from "@/lib/panel/types";

export const draftTitle = (draft: Draft) => (draft.type === "answer" ? draft.question : draft.title);

/** What is missing before the draft can be approved. */
export function draftProblem(draft: Draft, tone: Tone) {
  if (draft.type === "answer") return draft.answers[tone].trim() ? undefined : "Cevap boş olamaz.";
  if (!draft.title.trim()) return "Başlık boş olamaz.";
  if (!draft.description.trim()) return "Açıklama boş olamaz.";
  if (!draft.price) return "Fiyat 0’dan büyük olmalı.";
  return undefined;
}
