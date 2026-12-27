import styles from "./LockMark.module.css";

/** The link has opened the lock. It closes while the new password is being saved, and opens again if that fails. */
export function LockMark({ closed }: { closed: boolean }) {
  return (
    <span aria-hidden="true" data-closed={closed || undefined} className={styles.tile}>
      <svg viewBox="0 0 48 48" fill="none" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
        <path d="M16 24v-6a8 8 0 0 1 16 0v6" className={styles.shackle} />
        <g className={styles.body}>
          <rect x="11" y="23" width="26" height="18" rx="5" className="fill-accent stroke-ink" />
          <path d="M24 30v4" className={styles.keyhole} />
        </g>
      </svg>
    </span>
  );
}
