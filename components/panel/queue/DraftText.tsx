"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { FieldError, Input } from "@/components/ui/Input";
import { priceText } from "@/lib/panel/format";
import type { AnswerDraft, Draft, ListingDraft, Tone } from "@/lib/panel/types";
import { marketplaceNames } from "../names";
import { draftProblem } from "./draftRules";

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
    <p className="rounded-lg bg-accent-soft px-4 py-4 text-sm whitespace-pre-line">{draft.answers[tone]}</p>
  ) : (
    <ListingText draft={draft} />
  );
}

function ListingText({ draft }: { draft: ListingDraft }) {
  return (
    <div className="rounded-lg bg-accent-soft px-4 py-4">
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
  const [price, setPrice] = useState(draft.type === "listing" ? String(draft.price ?? "").replace(".", ",") : "");
  const [error, setError] = useState<string>();

  useEffect(() => {
    form.current?.querySelector<HTMLElement>("input, textarea")?.focus();
  }, []);

  function save() {
    const next: Draft = value.type === "listing" ? { ...value, price: readPrice(price) } : value;
    const problem = draftProblem(next, tone);
    setError(problem);
    if (!problem) onSave(next);
  }

  return (
    <form
      ref={form}
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        save();
      }}
      className="animate-fade-in"
    >
      {value.type === "answer" ? (
        <TextArea
          id={`${id}-text`}
          label="Cevap"
          value={value.answers[tone]}
          describedBy={error && `${id}-error`}
          onChange={(text) => setValue(withAnswer(value, tone, text))}
        />
      ) : (
        <div className="grid gap-4">
          <Input label="Başlık" value={value.title} maxLength={120} onChange={({ target }) => setValue({ ...value, title: target.value })} />
          <TextArea
            id={`${id}-text`}
            label="Açıklama"
            value={value.description}
            describedBy={error && `${id}-error`}
            onChange={(description) => setValue({ ...value, description })}
          />
          <Input label="Fiyat (₺)" inputMode="decimal" value={price} onChange={({ target }) => setPrice(target.value)} className="max-w-44" />
        </div>
      )}
      {error && <FieldError id={`${id}-error`}>{error}</FieldError>}
      <div className="mt-3 flex flex-wrap gap-3">
        <Button type="submit" size="sm">Değişikliği kaydet</Button>
        <Button variant="secondary" size="sm" onClick={onCancel}>Vazgeç</Button>
      </div>
    </form>
  );
}

function TextArea({ id, label, value, describedBy, onChange }: {
  id: string;
  label: string;
  value: string;
  describedBy?: string;
  onChange: (value: string) => void;
}) {
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-ui font-medium">{label}</label>
      <textarea
        id={id}
        rows={5}
        maxLength={2000}
        value={value}
        aria-invalid={Boolean(describedBy)}
        aria-describedby={describedBy}
        onChange={({ target }) => onChange(target.value)}
        className="block w-full rounded-md border bg-card px-4 py-3 leading-relaxed hover:border-decor aria-invalid:border-danger-ink! pointer-fine:text-sm"
      />
    </div>
  );
}

const withAnswer = (draft: AnswerDraft, tone: Tone, text: string): AnswerDraft => ({
  ...draft,
  answers: { ...draft.answers, [tone]: text },
});

/** "1.120,50" and "1120,50" are the same. Undefined when it is not a price. */
function readPrice(text: string) {
  const plain = text.replace(/[\s₺]/g, "").replace(/\.(?=\d{3}(\D|$))/g, "").replace(",", ".");
  const price = /^\d+(\.\d{1,2})?$/.test(plain) ? Number(plain) : 0;
  return price > 0 ? price : undefined;
}
