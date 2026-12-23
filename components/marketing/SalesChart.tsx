import type { CSSProperties } from "react";
import { cx } from "@/lib/cx";
import styles from "./Hero.module.css";
import { sampleSales } from "./heroData";

/** The bars start once the card is visible and follow each other closely. */
const firstBar = 300;
const nextBar = 30;

export function SalesChart({ className }: { className?: string }) {
  return (
    // One image for screen readers; the bars and day names are not read out.
    <div
      role="img"
      aria-label="Örnek haftalık satış grafiği. En yüksek çubuk cumartesi günü."
      className={cx("flex gap-3", className)}
    >
      {sampleSales.week.map(({ day, height, highlight }, index) => (
        // Centered items may stick out evenly, so a day name wider than its
        // bar still sits under the middle of it.
        <div
          key={day}
          className="flex min-w-0 flex-1 flex-col items-center gap-5 text-2xs text-on-dark-muted"
        >
          <span className="flex h-36.5 w-full items-end">
            <span
              className={cx(
                styles.bar,
                "w-full rounded-sm",
                highlight ? "bg-accent" : "bg-body",
              )}
              data-highlight={highlight || undefined}
              style={
                {
                  height: `${height}%`,
                  "--bar-delay": `${firstBar + index * nextBar}ms`,
                  // The hero stage sets its own rhythm from these two.
                  "--order": index,
                  "--weight": height,
                } as CSSProperties
              }
            />
          </span>
          {day}
        </div>
      ))}
    </div>
  );
}
