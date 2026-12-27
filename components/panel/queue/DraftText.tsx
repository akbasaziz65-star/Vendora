"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { FieldError, Input } from "@/components/ui/Input";
import { priceInput, priceText, readPrice } from "@/lib/panel/format";
import type { AnswerDraft, Draft, ListingDraft, Tone } from "@/lib/panel/types";
import { marketplaceNames } from "../names";
import { FocusLine } from "../FocusLine";
import { TextArea } from "../TextArea";
import { draftProblem, type DraftProblem } from "./draftRules";
import styles from "./Review.module.css";

/** The text of the agent. The seller reads it here and changes it here. */
export function DraftText({
  draft,
  tone,
  editing,
  onSave,
  onCancel,
}: {
  draft: Draft;
  tone: Tone;
  editing: boolean;
  onSave: (draft: Draft) => void;
  onCancel: () => void;
}) {
  if (editing) return <Editor draft={draft} tone={tone} onSave={onSave} onCancel={onCancel} />;
  return draft.type === "answer" ? (
    <p className="animate-fade-in rounded-lg bg-accent-soft px-4 py-4 text-sm whitespace-pre-line">{draft.answers[tone]}</p>
  ) : (
    <ListingText draft={draft} />
  );
}

function ListingText({ draft }: { draft: ListingDraft }) {
  return (
    <div className={`${styles.listing} rounded-lg bg-accent-soft px-4 py-4`}>
      <p className="font-medium">{draft.title}</p>
      <p className="mt-2 text-sm whitespace-pre-line text-body">{draft.description}</p>
      <p className="mt-3 flex flex-wrap items-center gap-2">
        <span className="mr-2 font-semibold">{draft.price ? priceText(draft.price) : "Fiyat yok"}</span>
        {draft.marketplaces.map((marketplace) => (
          <span key={marketplace} className="rounded-full bg-card px-3 py-1 text-2xs">
            {marketplaceNames[marketplace]}
          </span>
        ))}
      </p>
    </div>
  );
}

function Editor({ draft, tone, onSave, onCancel }: { draft: Draft; tone: Tone; onSave: (draft: Draft) => void; onCancel: () => void }) {
  const id = useId();
  const form = useRef<HTMLFormElement>(null);
  const [value, setValue] = useState(draft);
  const [price, setPrice] = useState(draft.type === "listing" ? priceInput(draft.price) : "");
  const [error, setError] = useState<DraftProblem>();
  const textError = error?.field === "description" || error?.field === "answer" ? error.message : undefined;

  useEffect(() => {
    form.current?.querySelector<HTMLElement>("input, textarea")?.focus();
  }, []);

  function save() {
    const next: Draft = value.type === "listing" ? { ...value, price: readPrice(price) } : value;
    const problem = draftProblem(next, tone);
    setError(problem);
    if (!problem) return onSave(next);
    requestAnimationFrame(() => form.current?.querySelector<HTMLElement>("[aria-invalid=true]")?.focus());
  }

  return (
    <form
      ref={form}
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        save();
      }}
      className="relative animate-fade-in"
    >
      {value.type === "answer" ? (
        <TextArea
          id={`${id}-text`}
          label="Cevap"
          value={value.answers[tone]}
          describedBy={textError && `${id}-error`}
          onChange={(text) => {
            setError(undefined);
            setValue(withAnswer(value, tone, text));
          }}
        />
      ) : (
        <div className="grid gap-4">
          <Input label="Başlık" value={value.title} maxLength={120} error={error?.field === "title" ? error.message : undefined}
            onChange={({ target }) => {
              if (error?.field === "title") setError(undefined);
              setValue({ ...value, title: target.value });
            }}
          />
          <TextArea
            id={`${id}-text`}
            label="Açıklama"
            value={value.description}
            describedBy={textError && `${id}-error`}
            onChange={(description) => {
              if (textError) setError(undefined);
              setValue({ ...value, description });
            }}
          />
          {textError && <FieldError id={`${id}-error`}>{textError}</FieldError>}
          <Input label="Fiyat (₺)" inputMode="decimal" value={price} error={error?.field === "price" ? error.message : undefined}
            onChange={({ target }) => {
              if (error?.field === "price") setError(undefined);
              setPrice(target.value);
            }}
            className="max-w-44"
          />
        </div>
      )}
      {value.type === "answer" && textError && <FieldError id={`${id}-error`}>{textError}</FieldError>}
      <div className="mt-3 flex flex-wrap gap-3">
        <Button type="submit" size="sm">Değişikliği kaydet</Button>
        <Button variant="secondary" size="sm" onClick={onCancel}>Vazgeç</Button>
      </div>
      <FocusLine />
    </form>
  );
}

const withAnswer = (draft: AnswerDraft, tone: Tone, text: string): AnswerDraft => ({
  ...draft,
  answers: { ...draft.answers, [tone]: text },
});
