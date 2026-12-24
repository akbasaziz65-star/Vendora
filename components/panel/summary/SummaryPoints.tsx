"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { requestPoints } from "@/lib/panel/actions";
import type { WeeklySummary } from "@/lib/panel/types";
import { BulbIcon, StarIcon } from "../icons";
import { failedText, requestedText } from "../names";
import { Outcome } from "../Notes";
import { usePanel } from "../PanelState";

export function SummaryPoints({ id: summaryId, points, requestedAtStart }: {
  id: string;
  points: WeeklySummary["points"];
  requestedAtStart: readonly string[];
}) {
  const { save } = usePanel();
  const [requested, setRequested] = useState(requestedAtStart);
  /** The point whose change was not saved. */
  const [failed, setFailed] = useState<string>();
  const [busy, setBusy] = useState(false);

  async function change(id: string, next: readonly string[]) {
    if (busy) return;
    setBusy(true);
    setFailed(undefined);
    if (await save(() => requestPoints(summaryId, next))) setRequested(next);
    else setFailed(id);
    setBusy(false);
  }

  return (
    <section aria-labelledby="maddeler" className="rounded-xl bg-card p-5 md:p-6">
      <div className="flex items-center gap-3">
        <span className="grid size-11 shrink-0 place-items-center rounded-md bg-dark text-accent">
          <StarIcon className="size-4" />
        </span>
        <div>
          <h2 id="maddeler" className="text-title leading-snug font-semibold">{points.length ? `Bu haftanın ${points.length} maddesi` : "Bu hafta madde yok"}</h2>
          <p className="text-xs text-muted">Tüm kanallardaki satışlara göre hazırlandı</p>
        </div>
      </div>
      <ol className="stagger mt-5">
        {points.map(({ id, text, advice, action }, index) => (
          <li key={id} className="flex animate-fade-up gap-4 border-t py-5 last:pb-0">
            <span aria-hidden="true" className="w-4 shrink-0 text-title leading-snug font-semibold text-decor">{index + 1}</span>
            <div className="min-w-0 flex-1">
              <h3 className="text-sm font-medium">{text}</h3>
              <div className="mt-3 flex flex-wrap items-center gap-3 rounded-md bg-ground p-3">
                <p className="flex min-w-36 flex-1 items-start gap-2 text-ui text-info-ink">
                  <BulbIcon className="mt-0.5 size-4" />
                  {advice}
                </p>
                <Button size="sm" disabled={requested.includes(id)} onClick={() => change(id, [...requested, id])}>
                  {action}
                </Button>
              </div>
              <Outcome
                failed={failed === id}
                text={failed === id ? failedText : requested.includes(id) ? requestedText(action) : undefined}
                onUndo={requested.includes(id) ? () => change(id, requested.filter((other) => other !== id)) : undefined}
                className="mt-3"
              />
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
