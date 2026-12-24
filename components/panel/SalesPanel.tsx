"use client";

import { useLayoutEffect, useRef, useState } from "react";
import type { PointerEvent, ReactNode } from "react";
import { SlidingIndicator, slideIndicator } from "@/components/ui/SlidingIndicator";
import { cx } from "@/lib/cx";
import { money } from "@/lib/panel/format";
import type { Channel, Overview, Period } from "@/lib/panel/types";
import { ChevronDownIcon } from "./icons";
import { SalesRing } from "./overview/SalesRing";
import styles from "./SalesPanel.module.css";
import { SampleLabel } from "./StatusBadge";

const periods: Record<Period, string> = { week: "Bu hafta", lastWeek: "Geçen hafta", month: "Bu ay" };
const channelNames: Record<Channel, string> = { web: "Web mağaza", marketplace: "Pazaryeri" };
const channels: readonly Channel[] = ["web", "marketplace"];
const dots: Record<Channel, string> = { web: "bg-accent", marketplace: "bg-dark" };

/** A channel somebody points at. It ends with the pointing and selects nothing. */
type Look = { channel: Channel; from: "ring" | "name" | "row" };

export function SalesPanel({ sales, sample, children }: Pick<Overview, "sales"> & { sample: boolean; children: ReactNode }) {
  const [period, setPeriod] = useState<Period>("week");
  const [selected, setSelected] = useState<Channel>(sales.week.web || !sales.week.marketplace ? "web" : "marketplace");
  const [look, setLook] = useState<Look | null>(null);
  const names = useRef<HTMLUListElement>(null);
  const lastSelected = useRef(selected);
  const amounts = sales[period];
  // A channel without sales has no arc that could answer.
  const looked = look !== null && amounts[look.channel] > 0;
  const active = looked ? look.channel : selected;

  // The pill moves over from the name that had it.
  useLayoutEffect(() => {
    const last = lastSelected.current;
    if (last === selected) return;
    lastSelected.current = selected;
    const find = (channel: Channel) =>
      names.current?.querySelector<HTMLElement>(`[data-name="${channel}"]`);
    const from = find(last);
    const to = find(selected);
    if (from && to) slideIndicator(from, to);
  }, [selected]);

  function changePeriod(next: Period) {
    setPeriod(next);
    setLook(null);
    // Keep the pin on the ring if only one channel has sales this period.
    const other = selected === "web" ? "marketplace" : "web";
    if (!sales[next][selected] && sales[next][other]) setSelected(other);
  }

  function lookAt(channel: Channel, from: Look["from"]) {
    setLook((last) => (last?.channel === channel && last.from === from ? last : { channel, from }));
  }

  /** The other way round: a sale shows which arc it is a part of. */
  function lookAtRow({ pointerType, target }: PointerEvent<HTMLDivElement>) {
    if (pointerType === "touch" || !(target instanceof Element)) return;
    const channel = target.closest<HTMLElement>("[data-channel]")?.dataset.channel as Channel | undefined;
    if (channel) lookAt(channel, "row");
  }

  return (
    <section
      aria-labelledby="istatistik"
      // Only from the ring down to the sales. A sale that is pointed at lights
      // up alone, or the list would look like it had been filtered.
      data-preview={look && look.from !== "row" ? look.channel : undefined}
      className="animate-fade-up rounded-xl bg-card p-5 md:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <h2 id="istatistik" className="text-title font-semibold">İstatistik</h2>
          {sample && <SampleLabel />}
        </div>
        <label className={cx(styles.period, "relative min-w-0")}>
          <span className="sr-only">Dönem</span>
          <select
            value={period}
            onChange={({ target }) => changePeriod(target.value as Period)}
            className="min-h-11 w-29 appearance-none rounded-md border bg-card pr-7 pl-3 text-xs max-md:w-36 max-md:text-base"
          >
            {Object.entries(periods).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
          <ChevronDownIcon className="pointer-events-none absolute top-1/2 right-2.5 size-4 -translate-y-1/2" />
        </label>
      </div>

      <SalesRing
        amounts={amounts}
        active={active}
        looked={looked}
        onLook={(channel) => (channel ? lookAt(channel, "ring") : setLook(null))}
        onSelect={setSelected}
      />

      <ul ref={names} className="isolate mt-4 flex flex-wrap justify-center gap-x-2">
        {channels.map((channel) => (
          <li key={channel}>
            <button
              type="button"
              data-name={channel}
              aria-pressed={selected === channel}
              onPointerEnter={({ pointerType }) => {
                if (pointerType !== "touch") lookAt(channel, "name");
              }}
              onPointerLeave={() => setLook(null)}
              onFocus={({ target }) => {
                if (target.matches(":focus-visible")) lookAt(channel, "name");
              }}
              onBlur={() => setLook(null)}
              onClick={() => setSelected(channel)}
              className={cx(
                styles.name,
                "group/name relative flex min-h-11 items-center gap-2 rounded-lg px-3 text-xs text-body aria-pressed:text-ink forced-colors:aria-pressed:underline",
              )}
            >
              <SlidingIndicator className="inset-y-1.5 text-fill group-aria-pressed/name:visible" />
              <span aria-hidden="true" className={cx(styles.dot, "size-3 rounded-sm", dots[channel])} />
              {channelNames[channel]}
              <span className="sr-only">: {money(amounts[channel])}</span>
            </button>
          </li>
        ))}
      </ul>
      <div onPointerOver={lookAtRow} onPointerLeave={() => setLook(null)}>
        {children}
      </div>
    </section>
  );
}
