"use client";

import { order } from "@/components/marketing/service-previews/order";
import { cx } from "@/lib/cx";
import type { Draft } from "@/lib/panel/types";
import styles from "./PaperStack.module.css";
import { watchPapers } from "./paperMotion";

/** The face of a sheet: a photo for a listing, a face for an answer. */
function Sheet({ type }: { type: Draft["type"] }) {
  return (
    <svg viewBox="0 0 34 44" fill="none" strokeLinecap="round" className={styles.print}>
      {type === "listing" ? (
        <rect x="6" y="6.5" width="11" height="9" rx="2.5" fill="var(--color-accent)" />
      ) : (
        <circle cx="10.5" cy="11" r="4.5" fill="var(--color-accent)" />
      )}
      <g stroke="var(--color-dark)" strokeWidth="2.2">
        {["M21 11h6.5", "M7 23h20", "M7 29h20", "M7 35h7"].map((d, i) => (
          <path key={d} d={d} pathLength={1} className={styles.line} style={order(i)} />
        ))}
      </g>
    </svg>
  );
}

/**
 * What waits for the seller, as paper: one sheet per draft and three at most,
 * the oldest in front. Every sheet lies at a depth of its own, so the stack
 * opens up when it turns. Leave it out when nothing waits.
 */
export function PaperStack({ types }: { types: readonly Draft["type"][] }) {
  return (
    <span aria-hidden="true" ref={watchPapers} className={styles.scene}>
      <span className={styles.stage}>
        {types.length > 2 && <span className={cx(styles.sheet, styles.back)} />}
        {types.length > 1 && <span className={cx(styles.sheet, styles.middle)} />}
        <span className={cx(styles.sheet, styles.front)}>
          <Sheet type={types[0]} />
          <span className={styles.clock}>
            <svg viewBox="0 0 20 20" fill="none" stroke="var(--color-accent)" strokeWidth="1.9" strokeLinecap="round">
              <path d="M10 10h3" className={styles.hour} />
              <path d="M10 10V5.4" className={styles.minute} />
            </svg>
          </span>
        </span>
      </span>
    </span>
  );
}
