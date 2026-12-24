"use client";

import { ArrowPair } from "@/components/marketing/ArrowPair";
import { waveHandlers } from "@/components/marketing/radialWave";
import { Reveal } from "@/components/marketing/Reveal";
import { order } from "@/components/marketing/service-previews/order";
import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { cx } from "@/lib/cx";
import { elapsed } from "@/lib/panel/format";
import type { Overview } from "@/lib/panel/types";
import { panelRoutes } from "./navigation";
import { Metric } from "./Metric";
import { AgentOrbit } from "./overview/AgentOrbit";
import { PaperStack } from "./overview/PaperStack";
import { RowGlow } from "./overview/RowGlow";
import styles from "./TodayCards.module.css";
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
    <div className="mt-3 grid gap-4 md:grid-cols-2">
      <Reveal className={cx(styles.slot, styles.queue)}>
        <Card data-card="" variant="dark" padding="none" className="animate-fade-up p-6">
          <div className={styles.top}>
            <div className="flex-none">
              <h3 className="text-ui text-on-dark-muted">Onayını bekliyor</h3>
              <p className="flex items-center gap-2 text-figure">
                <Metric value={String(drafts.length)} delay={120} /> iş
              </p>
            </div>
            {drafts.length > 0 && <PaperStack types={drafts.slice(-3).reverse().map(({ type }) => type)} />}
          </div>
          <p className={cx(styles.line, "mt-1 text-xs text-on-dark-muted")} style={order(0)}>
            {oldest ? `En eskisi ${elapsed(oldest.receivedAt, now, true)} önce geldi` : "Bekleyen iş yok"}
          </p>
          <div className="mt-auto flex flex-wrap items-end justify-between gap-3 pt-4">
            <p className={cx(styles.line, "text-sm text-on-dark")} style={order(1)}>
              {listings} ilan taslağı
              <br />
              {drafts.length - listings} müşteri cevabı
            </p>
            <ButtonLink
              href={panelRoutes.queue}
              variant="accent"
              size="sm"
              data-arrows=""
              className="isolate"
              {...waveHandlers}
              trailingIcon={<ArrowPair />}
            >
              <span aria-hidden="true" data-wave="" className={styles.wave} />
              İncele
            </ButtonLink>
          </div>
        </Card>
      </Reveal>
      <Reveal className={cx(styles.slot, styles.agent)}>
        <Card data-card="" padding="none" className="animate-fade-up p-6">
          <div className={styles.top}>
            <div className="flex-none">
              <h3 className="text-ui text-muted">Ajan bu hafta</h3>
              <p className="flex items-center gap-2 text-figure">
                <Metric value={String(agent.listings + agent.answers + agent.alerts)} delay={120} /> iş
              </p>
            </div>
            <AgentOrbit counts={done.map(([count]) => count)} />
          </div>
          <p className={cx(styles.line, "mt-1 text-xs text-muted")} style={order(0)}>
            tamamladı{sample && " · örnek veri"}
          </p>
          <div className="mt-auto pt-4">
            <div className="relative isolate w-fit">
              <dl className="flex flex-wrap gap-x-6 gap-y-2">
                {done.map(([count, label], i) => (
                  <div key={label} data-figure="" className={cx(styles.figure, "flex flex-col-reverse")} style={order(i)}>
                    <dt className="text-xs text-muted">{label}</dt>
                    <dd className="text-title font-semibold">
                      <Metric value={String(count)} delay={280 + i * 90} />
                    </dd>
                  </div>
                ))}
              </dl>
              <RowGlow rows="[data-figure]" className={styles.light} />
            </div>
          </div>
        </Card>
      </Reveal>
    </div>
  );
}
