"use client";

import { swapLabel } from "./swapMotion";
import styles from "./SwapLabel.module.css";

/**
 * Text of a button or a line that says what is going on right now. Another text
 * comes up from below while the last one leaves upwards. The three dots of
 * "Kaydediliyor…" are alive for as long as the text is there, so use them only
 * for work that is really under way.
 */
export function SwapLabel({ children }: { children: string }) {
  const [text, rest] = children.split("…");
  return (
    <span className={styles.place}>
      <span key={children} ref={swapLabel} className={styles.text}>
        {text}
        {rest !== undefined && (
          <>
            <span className="sr-only">…</span>
            <span aria-hidden="true" className={styles.dots}><i /><i /><i /></span>
            {rest}
          </>
        )}
      </span>
    </span>
  );
}
