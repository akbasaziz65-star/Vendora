import { cx } from "@/lib/cx";
import styles from "./ServiceSymbol.module.css";

/** `pathLength` 1 lets every outline be drawn with the same keyframes. */
const line = { pathLength: 1, className: styles.draw };

const symbols = {
  "product-listing": (
    <g className={styles.camera}>
      <path d="M3 9h5l2-4h8l2 4h5v14H3z" {...line} />
      <circle cx="14" cy="15.5" r="4.5" className={styles.lens} />
      <circle cx="14" cy="15.5" r="4.5" fill="currentColor" stroke="none" className={styles.shutter} />
      <path d="M22 12.5h.1" />
      <path d="M22.5 4.5V2M25 6l1.8-1.8M20 6l-1.8-1.8" stroke="var(--color-accent)" className={styles.flash} />
    </g>
  ),
  "customer-questions": (
    <g className={styles.bubble}>
      <path d="M8 21H6a3 3 0 0 1-3-3V8a3 3 0 0 1 3-3h16a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3h-9" />
      <path d="M13 21l-5 4.2V21" className={styles.tail} />
      {[9, 14, 19].map((x) => (
        <circle key={x} cx={x} cy="13" r="1.3" fill="currentColor" stroke="none" className={styles.dot} />
      ))}
    </g>
  ),
  "stock-price-alerts": (
    <>
      <g className={styles.crate}>
        <path d="M4 10v10.5l10 4.5 10-4.5V10" {...line} />
        <path d="M4 10l10 4.5L24 10M14 14.5V25" />
      </g>
      <path d="M4 10l10-5 10 5-10 4.5z" fill="var(--color-info)" className={styles.lid} />
    </>
  ),
  "weekly-summary": (
    <>
      <path d="M6 23.5V18" strokeWidth="4" className={styles.bar} />
      <path d="M14 23.5v-9.5" strokeWidth="4" className={styles.bar} />
      <path d="M22 23.5V11" strokeWidth="4" className={styles.bar} />
      <path d="M4.5 11.5 12.5 7.5 22 4" {...line} />
    </>
  ),
  "stock-sync": (
    <g className={styles.sync}>
      <path d="M4 14A10 10 0 0 1 21 7l2 3" {...line} />
      <path d="M24 14A10 10 0 0 1 7 21l-2-3" {...line} />
      <path d="M23 4v6h-6" className={styles.head} />
      <path d="M5 24v-6h6" className={styles.head} />
    </g>
  ),
};

/**
 * Drawing of a service that acts out its job once: when its row opens, is
 * hovered or has the keyboard focus. The styles read that from the row
 * (`li[data-open]` in a list with `data-play`). Elsewhere it stands still.
 */
export function ServiceSymbol({ id, className }: { id: string; className?: string }) {
  return (
    <svg
      viewBox="0 0 28 28"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={cx(styles.symbol, className)}
    >
      {symbols[id as keyof typeof symbols]}
    </svg>
  );
}
