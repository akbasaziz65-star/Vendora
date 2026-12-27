import { order } from "@/components/marketing/service-previews/order";
import { AlertIcon, CheckIcon } from "@/components/marketing/icons";
import { cx } from "@/lib/cx";
import { StarIcon } from "../icons";
import styles from "./WritingScene.module.css";

/**
 * How far the text for one photo is:
 * `next` waits for the photo before it, `writing` is with the agent right now,
 * `done` is in the queue, `failed` was refused.
 */
export type WritingState = "next" | "writing" | "done" | "failed";

/** Points of the photo that light up when the line passes them, in percent. */
const points = [[31, 30], [64, 40], [43, 57], [70, 69]] as const;

/**
 * Lies over the photo of a product while its text is written. Everything that
 * repeats runs only in `writing`, so it ends with the answer. It says nothing
 * about how far the agent is, because nobody knows.
 */
export function WritingScene({ state, onDone }: {
  state: WritingState;
  /** The new draft has been stamped. */
  onDone?: () => void;
}) {
  return (
    <span aria-hidden="true" data-state={state} className={cx(styles.scene, "absolute inset-0")}>
      <span className={styles.veil} />
      <span className={styles.scan} />
      {points.map(([left, top], index) => (
        <i key={index} className={styles.point} style={{ ...order(index), left: `${left}%`, top: `${top}%` }} />
      ))}
      <svg viewBox="0 0 40 40" fill="none" className={styles.corner}><path d="M4 16V9a5 5 0 0 1 5-5h7" /></svg>
      <svg viewBox="0 0 40 40" fill="none" className={styles.corner}><path d="M4 16V9a5 5 0 0 1 5-5h7" /></svg>
      <svg viewBox="0 0 40 40" fill="none" className={styles.corner}><path d="M4 16V9a5 5 0 0 1 5-5h7" /></svg>
      <svg viewBox="0 0 40 40" fill="none" className={styles.corner}><path d="M4 16V9a5 5 0 0 1 5-5h7" /></svg>
      {/* The sheet the text goes on. The photo looks out of its first place. */}
      <span className={styles.sheet}>
        <span className={styles.thumb}>
          <svg viewBox="0 0 24 24" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M4 17l5-6 4 4 3-3 4 5" />
          </svg>
          <StarIcon />
        </span>
        <span className={styles.lines}><i /><i /><i /></span>
      </span>
      <span
        className={cx(styles.seal, state === "failed" ? "bg-warning text-warning-ink" : "bg-success text-success-ink")}
        onAnimationEnd={({ target, currentTarget }) => {
          if (state === "done" && target === currentTarget) onDone?.();
        }}
      >
        {state === "failed" ? <AlertIcon strokeWidth="2.2" /> : <CheckIcon strokeWidth="2.6" />}
      </span>
    </span>
  );
}
