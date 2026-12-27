import type { ReactNode } from "react";
import { ChevronRightIcon } from "@/components/panel/icons";
import { cx } from "@/lib/cx";
import { dateRange, elapsed, money } from "@/lib/panel/format";
import type { WeeklySummary } from "@/lib/panel/types";
import { api } from "~/data";
import { useLoad, useShop } from "~/shop";
import { Card, Empty, Failed, Loading, Screen } from "~/ui/kit";
import { DailySales } from "./summary/DailySales";
import { Points } from "./summary/Points";

const change = (percent?: number) =>
  percent === undefined ? "Karşılaştırılacak hafta yok" : `Geçen haftaya göre ${percent < 0 ? "−" : "+"}%${Math.abs(percent)}`;

export function Summary() {
  // In an object, because "no summary yet" is an answer too.
  const { data, error, reload } = useLoad(async () => ({ summary: await api.summary() }));
  const summary = data?.summary;
  return (
    <Screen title="Haftalık özet" subtitle={summary ? dateRange(summary.from, summary.to) : "Ajanın haftana dair yorumu ve önerileri."} back>
      {summary ? (
        <Week key={summary.id} summary={summary} reload={reload} />
      ) : data ? (
        <Empty title="Henüz özet yok">Mağazan bağlanıp ilk haftası dolduğunda satışların, siparişlerin ve ajanın önerileri burada özetlenir.</Empty>
      ) : error ? (
        <Failed retry={() => void reload()} />
      ) : (
        <Loading />
      )}
    </Screen>
  );
}

function Week({ summary, reload }: { summary: WeeklySummary; reload: () => Promise<void> }) {
  const { state } = useShop();
  const { agent, channels, past } = summary;
  const waiting = state.drafts.filter(({ decision }) => decision === "pending");
  const oldest = waiting.at(-1);
  const total = channels.web + channels.marketplace;
  const web = total ? Math.round((channels.web / total) * 100) : 0;
  return (
    <>
      <div className="grid grid-cols-2 gap-2.5">
        <Figure dark title="Toplam satış" value={money(summary.total)}>{change(summary.totalChange)}</Figure>
        <Figure title="Sipariş" value={summary.orders}>{change(summary.ordersChange)}</Figure>
        <Figure title="Ajanın tamamladığı iş" value={agent.listings + agent.answers + agent.alerts}>
          {agent.listings} ilan · {agent.answers} cevap · {agent.alerts} uyarı
        </Figure>
        <Figure title="Onayını bekleyen" value={waiting.length}>
          {oldest ? `En eskisi ${elapsed(oldest.receivedAt, state.now, true)} önce` : "Bekleyen iş yok"}
        </Figure>
      </div>

      <DailySales days={summary.days} />
      <Points summary={summary} reload={reload} />

      <Card className="mt-4.5">
        <h2 className="text-md font-semibold">Satışlar nereden geldi?</h2>
        <div aria-hidden="true" className="mt-3 flex h-3 gap-0.5 overflow-hidden rounded-full bg-track">
          {total > 0 && (
            <>
              <div className="bg-accent" style={{ width: `${web}%` }} />
              <div className="flex-1 bg-dark" />
            </>
          )}
        </div>
        <dl className="mt-3 flex flex-wrap justify-between gap-x-4 text-ui">
          {([["Web mağaza", web, "bg-accent"], ["Pazaryeri", total ? 100 - web : 0, "bg-dark"]] as const).map(([name, share, color]) => (
            <div key={name} className="flex items-center gap-2">
              <span aria-hidden="true" className={cx("size-2.5 rounded-full", color)} />
              <dt>{name}</dt>
              <dd className="font-semibold">%{share}</dd>
            </div>
          ))}
        </dl>
      </Card>

      <Card className="mt-4.5">
        <h2 className="text-md font-semibold">Geçmiş özetler</h2>
        {!past.length && <p className="mt-2 text-ui text-muted">Önceki haftaların özeti burada birikir.</p>}
        <ul className="mt-3 empty:hidden">
          {past.map((week) => (
            <li key={week.from.getTime()} className="border-t border-line last:-mb-3">
              <details className="group/past">
                <summary className="flex min-h-11 list-none items-center justify-between gap-4 py-3 [&::-webkit-details-marker]:hidden">
                  <span>
                    <span className="block text-ui leading-snug font-medium">{dateRange(week.from, week.to)}</span>
                    <span className="block text-xs text-muted">{week.note}</span>
                  </span>
                  <ChevronRightIcon className="size-4 transition-motion group-open/past:rotate-90" />
                </summary>
                <p className="pb-4 text-ui text-body">Satış {money(week.total)} · {week.orders} sipariş · ajan {week.jobs} iş tamamladı</p>
              </details>
            </li>
          ))}
        </ul>
      </Card>
    </>
  );
}

function Figure({ dark, title, value, children }: { dark?: boolean; title: string; value: ReactNode; children: ReactNode }) {
  return (
    <section className={cx("rounded-lg px-5 py-4.5", dark ? "bg-dark text-white" : "bg-card")}>
      <h2 className={cx("text-ui", dark ? "text-on-dark-muted" : "text-muted")}>{title}</h2>
      <p className="mt-1 text-[1.375rem] leading-tight font-semibold whitespace-nowrap">{value}</p>
      <p className={cx("mt-2 text-xs", dark ? "text-on-dark-muted" : "text-muted")}>{children}</p>
    </section>
  );
}
