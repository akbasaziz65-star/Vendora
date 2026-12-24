"use client";

import type { CSSProperties } from "react";
import { order } from "@/components/marketing/service-previews/order";
import { cx } from "@/lib/cx";
import styles from "./Metric.module.css";
import { watchMetric } from "./overview/metricMotion";

const digits = Array.from("0123456789");
/** One turn to come in on, one to rest on, and the 0 that follows a 9. */
const rows = [...digits, ...digits, "0"];

/**
 * A formatted number on wheels, one per digit. They roll in once. When the
 * number changes, only the digits that differ turn on: upwards for more,
 * downwards for less, and from where they are if they were still turning.
 *
 * The value itself is always there for reading aloud. Without JavaScript or
 * with reduced motion the new number simply stands there.
 */
export function Metric({
  value,
  delay = 0,
  className,
}: {
  value: string;
  /** ms before the first roll, on top of `--enter-delay`. */
  delay?: number;
  className?: string;
}) {
  const characters = Array.from(value);
  const isDigit = (character: string) => digits.includes(character);
  const first = characters.findIndex(isDigit);
  const single = characters.filter(isDigit).length === 1;

  return (
    <span
      ref={watchMetric}
      data-value={value}
      data-single={single || undefined}
      data-empty={!/[1-9]/.test(value) || undefined}
      className={cx(styles.metric, className)}
      style={{ "--roll-delay": `${delay}ms` } as CSSProperties}
    >
      <span className="sr-only">{value}</span>
      <span aria-hidden="true" className={styles.figure}>
        {characters.map((character, i) => {
          // Counted from the right, so a digit keeps its wheel when the number
          // gets longer. The sign in front keeps its own name.
          const place = characters.length - i;
          const key = i < first ? `sign${i}` : place;
          if (!isDigit(character)) {
            return (
              <span key={key} data-part="" className={styles.mark}>
                {character}
              </span>
            );
          }
          return (
            <span key={key} data-part="" className={styles.wheel} style={order(i)}>
              <span
                data-digit={character}
                className={styles.strip}
                style={{ "--digit": character } as CSSProperties}
              >
                {rows.map((digit, row) => (
                  // It starts at a single 0, not at a row of leading zeros.
                  <span key={row}>{row === 0 && place > 1 ? "\u00a0" : digit}</span>
                ))}
              </span>
            </span>
          );
        })}
      </span>
    </span>
  );
}
