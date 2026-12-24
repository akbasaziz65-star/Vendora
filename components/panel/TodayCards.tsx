"use client";

import { ArrowPair } from "@/components/marketing/ArrowPair";
import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { elapsed } from "@/lib/panel/format";
import type { Overview } from "@/lib/panel/types";
import { panelRoutes } from "./navigation";
import { usePanel } from "./PanelState";

/** What waits for the seller and what the agent has done. */
export function TodayCards({ agent, sample }: Pick<Overview, "agent"> & { sample: boolean }) {
  const { drafts, now } = usePanel();
  const listings = drafts.filter(({ type }) => type === "listing").length;
  const oldest = drafts.at(-1);
  const done = [
    [agent.listings, "ilan yazdı"],
    [agent.answers, "cevap hazırladı"],
    [agent.alerts, "uyarı verdi"],
  ] as const;

  return (
    <div className="stagger mt-3 grid gap-4 md:grid-cols-2">
      <Card variant="dark" padding="none" className="animate-fade-up p-6">
        <h3 className="text-ui text-on-dark-muted">Onayını bekliyor</h3>
        <p className="text-figure">{drafts.length} iş</p>
        <p className="mt-1 text-xs text-on-dark-muted">
          {oldest ? `En eskisi ${elapsed(oldest.receivedAt, now, true)} önce geldi` : "Bekleyen iş yok"}
        </p>
        <div className="mt-auto flex flex-wrap items-end justify-between gap-3 pt-4">
          <p className="text-sm text-on-dark">
            {listings} ilan taslağı
            <br />
            {drafts.length - listings} müşteri cevabı
          </p>
          <ButtonLink
            href={panelRoutes.queue}
            variant="accent"
            size="sm"
            data-arrows=""
            trailingIcon={<ArrowPair />}
          >
            İncele
          </ButtonLink>
        </div>
      </Card>
      <Card padding="none" className="animate-fade-up p-6">
        <h3 className="text-ui text-muted">Ajan bu hafta</h3>
        <p className="text-figure">{agent.listings + agent.answers + agent.alerts} iş</p>
        <p className="mt-1 text-xs text-muted">tamamladı{sample && " · örnek veri"}</p>
        <dl className="mt-auto flex flex-wrap gap-x-6 gap-y-2 pt-4">
          {done.map(([count, label]) => (
            <div key={label} className="flex flex-col-reverse">
              <dt className="text-xs text-muted">{label}</dt>
              <dd className="text-title font-semibold">{count}</dd>
            </div>
          ))}
        </dl>
      </Card>
    </div>
  );
}
