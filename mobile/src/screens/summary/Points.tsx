import { useState } from "react";
import { AlertIcon, CheckIcon } from "@/components/marketing/icons";
import { failedText, requestedText } from "@/components/panel/names";
import type { WeeklySummary } from "@/lib/panel/types";
import { api } from "~/data";
import { useShop } from "~/shop";
import { Button, Card, Note } from "~/ui/kit";

export function Points({ summary: { id: summaryId, points, requested: atStart }, reload }: { summary: WeeklySummary; reload: () => Promise<void> }) {
  const { shop } = useShop();
  const [requested, setRequested] = useState(atStart);
  const [busy, setBusy] = useState<string>();
  /** The point whose change was not saved. */
  const [failed, setFailed] = useState<string>();

  /** The whole list is stored, not only the new one. */
  async function change(id: string, next: readonly string[]) {
    if (busy) return;
    setBusy(id);
    setFailed(undefined);
    const saved = await api.requestPoints(summaryId, next);
    if (saved) setRequested(next);
    else setFailed(id);
    await reload();
    setBusy(undefined);
  }

  return (
    <Card className="mt-4.5">
      <h2 className="text-md font-semibold">{points.length ? `Bu haftanın ${points.length} maddesi` : "Bu hafta madde yok"}</h2>
      {points.length > 0 && <p className="text-xs text-muted">{shop.sample ? "Ajanın yorumu · örnek veri" : "Tüm kanallardaki satışlara göre hazırlandı"}</p>}
      <ol className="mt-3 empty:hidden">
        {points.map(({ id, text, advice, action }, index) => (
          <li key={id} className="flex gap-3 border-t border-line py-4 last:pb-0">
            <span aria-hidden="true" className="w-4 shrink-0 text-md leading-snug font-semibold text-decor">{index + 1}</span>
            <div className="min-w-0 flex-1">
              <h3 className="text-sm leading-snug font-medium">{text}</h3>
              <p className="mt-2.5 rounded-md bg-accent-soft px-3.5 py-3 text-ui text-info-ink">{advice}</p>
              {requested.includes(id) ? (
                <div role="status" className="mt-2.5 text-xs text-muted">
                  <p className="flex gap-2"><CheckIcon className="mt-0.5 size-3.5" />{requestedText(action)}</p>
                  <button type="button" disabled={Boolean(busy)} onClick={() => void change(id, requested.filter((other) => other !== id))} className="press -mb-2 min-h-11 font-medium text-ink underline underline-offset-2 disabled:opacity-50">
                    Geri al<span className="sr-only">: {action}</span>
                  </button>
                </div>
              ) : (
                <Button size="sm" className="mt-2.5" busy={busy === id} disabled={Boolean(busy)} onClick={() => void change(id, [...requested, id])}>{action}</Button>
              )}
              {failed === id && <div role="alert" className="mt-2.5"><Note tone="danger" icon={AlertIcon}>{failedText}</Note></div>}
            </div>
          </li>
        ))}
      </ol>
    </Card>
  );
}
