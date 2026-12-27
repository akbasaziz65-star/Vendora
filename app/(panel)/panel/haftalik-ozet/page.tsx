import type { Metadata } from "next";
import bars from "@/components/panel/Bars.module.css";
import { Metric } from "@/components/panel/Metric";
import { PanelPage } from "@/components/panel/PanelPage";
import { QueueFigure } from "@/components/panel/QueueFigure";
import { EmptyState } from "@/components/panel/Notes";
import { ChevronRightIcon } from "@/components/panel/icons";
import { DailySales } from "@/components/panel/summary/DailySales";
import { SummaryPoints } from "@/components/panel/summary/SummaryPoints";
import { Card, CardTitle } from "@/components/ui/Card";
import { dateRange, money } from "@/lib/panel/format";
import { getSummary } from "@/lib/panel/queries";

export const metadata: Metadata = { title: "Haftalık özet — Vendora" };

const change = (percent?: number) =>
  percent === undefined ? "Karşılaştırılacak hafta yok" : `Geçen haftaya göre ${percent < 0 ? "−" : "+"}%${Math.abs(percent)}`;

export default async function SummaryPage() {
  const summary = await getSummary();
  if (!summary) {
    return (
      <PanelPage title="Haftalık özet" lead="Ajanın haftana dair yorumu ve önerileri.">
        <EmptyState scene="summary" title="Henüz özet yok">
          Mağazan bağlanıp ilk haftası dolduğunda satışların, siparişlerin ve ajanın önerileri burada özetlenir.
        </EmptyState>
      </PanelPage>
    );
  }
  const { agent, channels } = summary;
  const total = channels.web + channels.marketplace;
  const web = total ? Math.round((channels.web / total) * 100) : 0;

  return (
    <PanelPage title="Haftalık özet" lead={`${dateRange(summary.from, summary.to)} · Ajanın son 7 güne dair yorumu ve önerileri.`}>
      <div data-cascade="" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card variant="dark" padding="sm">
          <h2 className="text-ui text-on-dark-muted">Toplam satış</h2>
          <p className="text-figure"><Metric value={money(summary.total)} delay={160} /></p>
          <p className="mt-1 text-xs text-on-dark-muted">{change(summary.totalChange)}</p>
        </Card>
        <Card padding="sm">
          <h2 className="text-ui text-muted">Sipariş</h2>
          <p className="text-figure"><Metric value={String(summary.orders)} delay={230} /></p>
          <p className="mt-1 text-xs text-muted">{change(summary.ordersChange)}</p>
        </Card>
        <Card padding="sm">
          <h2 className="text-ui text-muted">Ajanın tamamladığı iş</h2>
          <p className="text-figure"><Metric value={String(agent.listings + agent.answers + agent.alerts)} delay={300} /></p>
          <p className="mt-1 text-xs text-muted">
            {agent.listings} ilan · {agent.answers} cevap · {agent.alerts} uyarı
          </p>
        </Card>
        <Card padding="sm">
          <h2 className="text-ui text-muted">Onayını bekleyen</h2>
          <QueueFigure />
        </Card>
      </div>

      <div data-cascade="" className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] xl:items-start">
        <SummaryPoints key={summary.id} id={summary.id} points={summary.points} requestedAtStart={summary.requested} />
        <div data-cascade="" className="grid gap-5">
          <DailySales days={summary.days} />
          <Card padding="sm">
            <CardTitle as="h2">Satışlar nereden geldi?</CardTitle>
            <div aria-hidden="true" className={`${bars.shares} mt-4 flex h-4 gap-0.5 overflow-hidden rounded-sm bg-track`}>
              {total > 0 && (
                <>
                  <div className="bg-accent" style={{ width: `${web}%` }} />
                  <div className="flex-1 bg-dark" />
                </>
              )}
            </div>
            <dl className="mt-3 flex flex-wrap justify-between gap-x-5 text-ui">
              {([["Web mağaza", web, "bg-accent"], ["Pazaryeri", total ? 100 - web : 0, "bg-dark"]] as const).map(
                ([name, share, color]) => (
                  <div key={name} className="flex items-center gap-2">
                    <span aria-hidden="true" className={`size-2.5 rounded-full ${color}`} />
                    <dt>{name}</dt>
                    <dd className="font-semibold">%{share}</dd>
                  </div>
                ),
              )}
            </dl>
          </Card>
          <Card padding="sm">
            <CardTitle as="h2">Geçmiş özetler</CardTitle>
            {!summary.past.length && <p className="mt-3 text-ui text-muted">Önceki haftaların özeti burada birikir.</p>}
            <ul className="mt-3">
              {summary.past.map((week) => (
                <li key={week.from.getTime()} className="border-t">
                  <details className="group/past">
                    <summary className="flex min-h-11 list-none items-center justify-between gap-4 rounded-md py-3 [&::-webkit-details-marker]:hidden">
                      <span>
                        <span className="block text-sm leading-snug font-medium">{dateRange(week.from, week.to)}</span>
                        <span className="block text-xs text-muted">{week.note}</span>
                      </span>
                      <ChevronRightIcon className="size-4 transition-motion group-open/past:rotate-90" />
                    </summary>
                    <p className="animate-fade-up pb-4 text-ui text-body">
                      Satış {money(week.total)} · {week.orders} sipariş · ajan {week.jobs} iş tamamladı
                    </p>
                  </details>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </div>
    </PanelPage>
  );
}
