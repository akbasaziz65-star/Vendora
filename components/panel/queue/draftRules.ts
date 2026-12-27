import type { Draft, Tone } from "@/lib/panel/types";

export const draftTitle = (draft: Draft) => (draft.type === "answer" ? draft.question : draft.title);

/** What is missing before the draft can be approved. */
export type DraftProblem = { field: "answer" | "title" | "description" | "price"; message: string };

export function draftProblem(draft: Draft, tone: Tone): DraftProblem | undefined {
  if (draft.type === "answer") return draft.answers[tone].trim() ? undefined : { field: "answer", message: "Cevap boş olamaz." };
  if (!draft.title.trim()) return { field: "title", message: "Başlık boş olamaz." };
  if (!draft.description.trim()) return { field: "description", message: "Açıklama boş olamaz." };
  if (!draft.price || draft.price <= 0) return { field: "price", message: "0’dan büyük bir fiyat yaz. Örnek 1.250,50" };
  if (draft.price >= 1e10) return { field: "price", message: "Fiyat 10 milyar TL’den küçük olmalı." };
  return undefined;
}
