"use client";

import { cx } from "@/lib/cx";
import styles from "./RowGlow.module.css";
import { watchRows } from "./rowMotion";

/**
 * One light for a whole list. It opens under the row the mouse is on, glides to
 * the next one and goes out behind it. Put it last in a positioned box around
 * the list; `rows` finds the rows in that box. `--spill` is how far it reaches
 * past a row. The rows stay plain text: nothing here says "click me".
 */
export function RowGlow({ rows, className }: { rows: string; className?: string }) {
  return (
    <span
      aria-hidden="true"
      ref={watchRows}
      data-rows={rows}
      className={cx(styles.glow, className)}
    />
  );
}
