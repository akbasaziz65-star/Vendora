"use client";

import { useRef, useState } from "react";
import type { ReactNode } from "react";
import { BoxIcon, ClockIcon, type IconProps } from "@/components/marketing/icons";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { cx } from "@/lib/cx";
import { ago } from "@/lib/panel/format";
import type { Alert, AlertKind } from "@/lib/panel/types";
import { ChoiceBar } from "../ChoiceBar";
import { TagIcon } from "../icons";
import { failedText, requestedText } from "../names";
import { Metric } from "../Metric";
import { EmptyState, Note, Outcome } from "../Notes";
import { usePanel } from "../PanelState";
import { announce, useGlide } from "../useGlide";
import styles from "./Alerts.module.css";

const kinds: Record<AlertKind, { label: string; colors: string; icon: (props: IconProps) => ReactNode }> = {
  stock: { label: "Stok", colors: "bg-warning text-warning-ink", icon: BoxIcon },
  price: { label: "Fiyat", colors: "bg-info text-info-ink", icon: TagIcon },
  idle: { label: "Durgun ürün", colors: "bg-track text-body", icon: ClockIcon },
};
const kindOrder = ["stock", "price", "idle"] as const;
const decisions = { handled: "approved", dismissed: "rejected", open: "restored" } as const satisfies Record<Alert["status"], string>;

export function AlertsView({ sample }: { sample: boolean }) {
  const { alerts, handled, setAlertStatus, now } = usePanel();
  const [filter, setFilter] = useState<AlertKind | "all">("all");
  const [outcome, setOutcome] = useState<{ text: string; id?: string; failed?: boolean }>();
  const message = useRef<HTMLDivElement>(null);
  const rows = alerts.filter(({ kind }) => filter === "all" || kind === filter);
  const list = useGlide<HTMLUListElement>(rows.map(({ id }) => id));

  async function change(id: string, status: Alert["status"], text: string) {
    announce(decisions[status]);
    const saved = setAlertStatus(id, status);
    setOutcome(undefined);
    // The pressed button leaves with its card.
    message.current?.focus({ preventScroll: true });
    setOutcome((await saved) ? { text, id: status === "open" ? undefined : id } : { text: failedText, failed: true });
  }

  const figures = [
    ["Aktif uyarı", alerts.length],
    ["Yeni", alerts.filter(({ fresh }) => fresh).length],
    ["Son 7 günde ele alınan", handled],
  ] as const;

  return (
    <>
      <dl data-cascade="" className="grid gap-4 sm:grid-cols-3">
        {figures.map(([label, count], index) => (
          <Card key={label} padding="sm" variant={index ? "default" : "dark"}>
            <dt className={cx("text-ui", index ? "text-muted" : "text-on-dark-muted")}>{label}</dt>
            <dd className="text-figure"><Metric value={String(count)} delay={160 + index * 70} /></dd>
          </Card>
        ))}
      </dl>
      <div className="mt-5 flex flex-wrap items-center justify-between gap-x-5 gap-y-2">
        <ChoiceBar
          label="Uyarı türü"
          value={filter}
          onChange={setFilter}
          choices={[
            { value: "all", label: "Tümü", count: alerts.length },
            ...kindOrder.map((kind) => ({
              value: kind,
              label: kinds[kind].label,
              count: alerts.filter((alert) => alert.kind === kind).length,
            })),
          ]}
        />
        <p className="text-ui text-muted">Otomatik kontrol henüz başlamadı{sample && ", uyarılar örnek"}</p>
      </div>
      <div ref={message} tabIndex={-1} className="rounded-md">
        <Outcome
          text={outcome?.text}
          failed={outcome?.failed}
          onUndo={outcome?.id ? () => change(outcome.id!, "open", "Geri alındı, uyarı yeniden listede.") : undefined}
          className="mt-5"
        />
      </div>
      <ul ref={list} aria-label="Uyarılar" data-cascade="" className="relative mt-5 grid gap-4 lg:grid-cols-2">
        {rows.map((alert) => {
          const { label, colors, icon: Icon } = kinds[alert.kind];
          return (
            <li key={alert.id} data-row={alert.id} className={cx(styles.card, "flex flex-col rounded-lg bg-card p-5")}>
              <div className="flex items-start gap-3">
                <span aria-hidden="true" className={cx(styles[alert.kind], "grid size-11 shrink-0 place-items-center rounded-md", colors)}>
                  <Icon className="size-5" />
                </span>
                <div className="min-w-0">
                  <p className="flex flex-wrap items-center gap-2 text-xs text-muted">
                    <span className={cx("rounded-sm px-2 py-0.5 text-2xs font-medium", colors)}>{label}</span>
                    {alert.fresh && <span className={cx(styles.fresh, "rounded-sm bg-dark px-2 py-0.5 text-2xs font-medium text-white")}>Yeni</span>}
                    {ago(alert.raisedAt, now)}
                  </p>
                  <h2 className="mt-1 leading-snug font-semibold">{alert.title}</h2>
                </div>
              </div>
              <ul className="mt-4 flex flex-wrap gap-2">
                {alert.facts.map((fact) => (
                  <li key={fact} className="rounded-full bg-fill px-3 py-1 text-xs">{fact}</li>
                ))}
              </ul>
              <Note look="advice" className="mt-4 mb-4">{alert.suggestion}</Note>
              <div className="mt-auto flex flex-wrap gap-3">
                <Button size="sm" onClick={() => change(alert.id, "handled", requestedText(alert.action))}>{alert.action}</Button>
                <Button size="sm" variant="secondary" onClick={() => change(alert.id, "dismissed", `“${alert.title}” uyarısı yoksayıldı.`)}>
                  Yoksay<span className="sr-only">: {alert.title}</span>
                </Button>
              </div>
            </li>
          );
        })}
      </ul>
      {!rows.length && (
        <EmptyState scene="alerts" title={alerts.length ? "Bu türde uyarı yok" : "Açık uyarı yok"}>Stok ya da fiyatla ilgili bir sorun görüldüğünde önerisiyle birlikte burada çıkar.</EmptyState>
      )}
    </>
  );
}
