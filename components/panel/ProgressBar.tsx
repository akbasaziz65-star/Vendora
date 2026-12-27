import type { CSSProperties } from "react";
import { cx } from "@/lib/cx";
import styles from "./Bars.module.css";

/** Part of an allowance. The numbers stand next to it, so it is decoration. */
export function ProgressBar({ used, limit, tone = "ink", className }: {
  used: number;
  limit: number;
  tone?: "ink" | "onDark";
  className?: string;
}) {
  const share = limit ? Math.min(1, used / limit) : 0;
  const full = share === 1 && tone === "ink";
  return (
    <div aria-hidden="true" className={cx("isolate h-2.5 overflow-hidden rounded-full", tone === "ink" ? "bg-track" : "bg-body", className)}>
      <div
        style={{ "--share": share } as CSSProperties}
        className={cx(
          styles.across,
          "h-full rounded-full",
          full ? "bg-warning-ink" : tone === "ink" ? "bg-ink" : "bg-accent",
        )}
      />
    </div>
  );
}
