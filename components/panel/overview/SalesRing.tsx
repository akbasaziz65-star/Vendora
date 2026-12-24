"use client";

import { useRef } from "react";
import type { CSSProperties, MouseEvent, PointerEvent } from "react";
import { cx } from "@/lib/cx";
import { money } from "@/lib/panel/format";
import type { Channel } from "@/lib/panel/types";
import { Metric } from "../Metric";
import { watchRing } from "./ringMotion";
import {
  amountAt,
  arcsOf,
  channelAt,
  channels,
  gain,
  loss,
  mixOf,
  pinAngle,
  pinAt,
  placeOf,
  radius,
  weight,
} from "./ringShape";
import styles from "./SalesRing.module.css";

const looks: Record<Channel, { line: string; dot: string }> = {
  web: { line: "text-accent", dot: "bg-accent" },
  marketplace: { line: "text-dark", dot: "bg-dark" },
};

const ring = { cx: 100, cy: 100, r: radius };

/**
 * Total sales as a ring with one arc per channel. The markup is the finished
 * picture, ringMotion.ts moves from one picture to the next. The mouse is read
 * on one ring that never moves or changes its width, so an arc that reacts can
 * not slip away from under it.
 */
export function SalesRing({
  amounts,
  active,
  looked,
  onLook,
  onSelect,
}: {
  amounts: Record<Channel, number>;
  /** The channel that carries the pin. */
  active: Channel;
  /** Someone points at that channel right now. */
  looked: boolean;
  onLook: (channel: Channel | null) => void;
  onSelect: (channel: Channel) => void;
}) {
  const center = useRef<{ x: number; y: number }>(undefined);
  const total = amounts.web + amounts.marketplace;
  const formatted = money(total);
  const arcs = arcsOf(mixOf(amounts));
  const angle = pinAngle(arcs[active]);
  const pin = pinAt(angle);
  const amount = amountAt(angle);

  function under({ currentTarget, pageX, pageY }: MouseEvent<SVGCircleElement>) {
    if (!center.current) {
      // Once per visit, and in page coordinates: scrolling does not change it.
      const { left, top, width, height } = (currentTarget.ownerSVGElement ?? currentTarget).getBoundingClientRect();
      center.current = { x: left + window.scrollX + width / 2, y: top + window.scrollY + height / 2 };
    }
    const place = placeOf(pageX - center.current.x, pageY - center.current.y);
    return channelAt(place, arcs, looked ? active : undefined);
  }

  function look(event: PointerEvent<SVGCircleElement>) {
    if (event.pointerType === "touch") return;
    const channel = under(event);
    if (!looked || channel !== active) onLook(channel);
  }

  function leave() {
    center.current = undefined;
    onLook(null);
  }

  return (
    <div
      ref={watchRing}
      className={styles.chart}
      data-web={amounts.web}
      data-marketplace={amounts.marketplace}
      data-active={active}
      data-look={looked}
      data-wide={formatted.length > 10}
    >
      <div className="relative mx-auto aspect-square w-full max-w-52">
        <svg aria-hidden="true" viewBox="0 0 200 200" fill="none" className="size-full">
          <g transform="rotate(-90 100 100)">
            {/* Thin while the ring opens, as wide as the arcs without sales. */}
            <circle
              {...ring}
              data-piece="track"
              strokeWidth={total ? 4 : weight}
              opacity={total ? 0 : 1}
              className={cx(styles.track, "stroke-track")}
            />
            <g strokeLinecap="round" className={styles.late}>
              {channels.map((channel) => {
                const { start, length } = arcs[channel];
                return (
                  <circle
                    key={channel}
                    {...ring}
                    data-piece={channel}
                    pathLength={100}
                    stroke="currentColor"
                    strokeWidth={weight + (looked ? (channel === active ? gain : -loss) : 0)}
                    strokeDasharray={`${length.toFixed(3)} 200`}
                    strokeDashoffset={(length + 200 - start).toFixed(3)}
                    visibility={amounts[channel] > 0 ? "visible" : "hidden"}
                    className={looks[channel].line}
                  />
                );
              })}
              <circle {...ring} data-piece="glint" pathLength={100} visibility="hidden" className="stroke-white" />
            </g>
            {total > 0 && (
              <circle
                {...ring}
                strokeWidth="46"
                className={styles.hit}
                onPointerMove={look}
                onPointerLeave={leave}
                onClick={(event) => onSelect(under(event))}
              />
            )}
          </g>
          <line data-piece="stem" stroke="var(--color-dark)" strokeWidth="2" opacity="0" pointerEvents="none" />
        </svg>
        <p className="pointer-events-none absolute inset-0 grid place-content-center text-center">
          <span className="text-xs text-muted">Toplam satış</span>
          <span
            className={cx(styles.total, styles.late, "text-title font-semibold")}
            style={{ "--characters": formatted.length } as CSSProperties}
            aria-live="polite"
            aria-atomic="true"
          >
            <Metric value={formatted} />
          </span>
        </p>
        <span
          aria-hidden="true"
          data-piece="place"
          data-empty={total === 0 || undefined}
          className={cx(styles.place, styles.late)}
          style={
            {
              "--pin-x": pin.x.toFixed(2),
              "--pin-y": pin.y.toFixed(2),
              "--amount-x": amount.x.toFixed(2),
              "--amount-y": amount.y.toFixed(2),
            } as CSSProperties
          }
        >
          <span data-piece="marker" className={styles.marker}>
            <span className={cx(styles.pin, looks[active].dot)} />
            <span
              data-piece="amount"
              className={cx(styles.amount, "rounded-sm bg-dark px-2 py-1 text-2xs font-medium whitespace-nowrap text-white")}
            >
              <Metric value={money(amounts[active])} delay={260} />
            </span>
          </span>
        </span>
      </div>
    </div>
  );
}
