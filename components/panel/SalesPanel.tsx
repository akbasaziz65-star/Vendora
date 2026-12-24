"use client";

import { useState } from "react";
import type { ReactNode } from "react";
import { cx } from "@/lib/cx";
import { money } from "@/lib/panel/format";
import type { Channel, Overview, Period } from "@/lib/panel/types";
import { ChevronDownIcon } from "./icons";
import styles from "./SalesPanel.module.css";
import { SampleLabel } from "./StatusBadge";

const periods: Record<Period, string> = { week: "Bu hafta", lastWeek: "Geçen hafta", month: "Bu ay" };
const channelNames: Record<Channel, string> = { web: "Web mağaza", marketplace: "Pazaryeri" };
const channels: readonly Channel[] = ["web", "marketplace"];
const looks: Record<Channel, { line: string; dot: string }> = {
  web: { line: "text-accent", dot: "bg-accent" },
  marketplace: { line: "text-dark", dot: "bg-dark" },
};

/* The ring is measured in percent of its length. A round end sticks out by half
   the line, 2.6 on each side, and 1.4 of surface stays between two ends. */
const radius = 80;
const gap = 6.6;

export function SalesPanel({ sales, sample, children }: Pick<Overview, "sales"> & { sample: boolean; children: ReactNode }) {
  const [period, setPeriod] = useState<Period>("week");
  const [active, setActive] = useState<Channel>("web");
  const amounts = sales[period];
  const total = amounts.web + amounts.marketplace;

  const arcs = arcsOf(amounts);
  const arc = arcs[active];
  // The label sits on its arc, close to where it begins, and leans outward.
  const angle = ((arc.start + arc.length * 0.22) / 100) * 2 * Math.PI;
  const at = { left: `${50 + 50 * Math.sin(angle)}%`, top: `${50 - 50 * Math.cos(angle)}%` };

  return (
    <section aria-labelledby="istatistik" className="animate-fade-up rounded-xl bg-card p-5 [--enter-delay:150ms] md:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <h2 id="istatistik" className="text-title font-semibold">İstatistik</h2>
          {sample && <SampleLabel />}
        </div>
        <label className="relative min-w-0">
          <span className="sr-only">Dönem</span>
          <select
            value={period}
            onChange={({ target }) => setPeriod(target.value as Period)}
            className="min-h-11 w-29 appearance-none rounded-md border bg-card pr-7 pl-3 text-xs max-md:w-36 max-md:text-base"
          >
            {Object.entries(periods).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
          <ChevronDownIcon className="pointer-events-none absolute top-1/2 right-2.5 size-4 -translate-y-1/2" />
        </label>
      </div>

      <div className="relative mx-auto mt-7 size-52">
        <svg aria-hidden="true" viewBox="0 0 200 200" className="size-full -rotate-90">
          {total === 0 && <circle cx="100" cy="100" r={radius} fill="none" strokeWidth="26" className="stroke-track" />}
          {channels.map((channel) => {
            const { start, length } = arcs[channel];
            return (
              <circle
                key={channel}
                cx="100"
                cy="100"
                r={radius}
                fill="none"
                stroke="currentColor"
                strokeWidth={26}
                strokeLinecap="round"
                pathLength={100}
                strokeDasharray={`${length} 200`}
                strokeDashoffset={-start}
                onPointerEnter={() => setActive(channel)}
                className={cx(styles.arc, looks[channel].line, amounts[channel] === 0 && "hidden")}
              />
            );
          })}
        </svg>
        <p className="pointer-events-none absolute inset-0 grid place-content-center text-center">
          <span className="text-xs text-muted">Toplam satış</span>
          <span key={period} className="animate-fade-up text-title font-semibold" aria-live="polite">
            {money(total)}
          </span>
        </p>
        {amounts[active] > 0 && (
          <span
            aria-hidden="true"
            style={at}
            className={cx(styles.label, "absolute rounded-sm bg-dark px-3 py-1 text-2xs font-medium whitespace-nowrap text-white")}
          >
            {money(amounts[active])}
          </span>
        )}
      </div>

      <ul className="mt-4 flex flex-wrap justify-center gap-x-2">
        {channels.map((channel) => (
          <li key={channel}>
            <button
              type="button"
              aria-pressed={active === channel}
              onClick={() => setActive(channel)}
              className="flex min-h-11 items-center gap-2 rounded-md px-3 text-xs text-body aria-pressed:text-ink"
            >
              <span aria-hidden="true" className={cx("size-3 rounded-sm", looks[channel].dot)} />
              {channelNames[channel]}
              <span className="sr-only">: {money(amounts[channel])}</span>
            </button>
          </li>
        ))}
      </ul>
      {children}
    </section>
  );
}

function arcsOf(amounts: Record<Channel, number>): Record<Channel, { start: number; length: number }> {
  const total = amounts.web + amounts.marketplace;
  // One channel alone closes the ring and needs no gap.
  if (!amounts.web || !amounts.marketplace) {
    const whole = { start: 0, length: 100 };
    return { web: whole, marketplace: whole };
  }
  const free = 100 - 2 * gap;
  const web = (amounts.web / total) * free;
  return {
    web: { start: gap / 2, length: web },
    marketplace: { start: gap * 1.5 + web, length: free - web },
  };
}
