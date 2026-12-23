import type { ReactNode } from "react";
import { cx } from "@/lib/cx";
import type { ServiceDetails } from "./serviceDetails";
import styles from "./ServiceIcon.module.css";

const row = [0, 1, 2];

/**
 * The shapes of the icon family (24 units, 2 unit round strokes), cut into the
 * parts that move. At rest they look exactly like the icons of the same name.
 */
const icons: Record<ServiceDetails["motion"], ReactNode> = {
  focus: (
    <>
      <path className={styles.flash} d="M20.5 2.6V.4M23.2 4.6l1.7-1.4M17.8 3.4l-1-1.9" strokeWidth="1.6" />
      <g className={styles.camera}>
        <path d="M4 8h3l2-3h6l2 3h3v11H4z" />
        <circle className={styles.lens} cx="12" cy="13" r="3" />
      </g>
    </>
  ),
  nudge: (
    <g className={styles.bubble}>
      <path d="M4 5h16v11H8l-4 4z" />
      {row.map((i) => (
        <circle key={i} className={cx(styles.dot, styles[`part${i}`])} cx={8 + 4 * i} cy="10.5" r="1.25"
          fill="currentColor" stroke="none" />
      ))}
    </g>
  ),
  ring: (
    <>
      <path className={styles.clapper} d="M10.5 21.5h3" />
      <path className={styles.bell} d="M6 17v-6a6 6 0 0 1 12 0v6l1.5 1h-15z" />
    </>
  ),
  grow: (
    <>
      {["M5 20v-9", "M12 20V5", "M19 20v-6"].map((d, i) => (
        <path key={d} className={cx(styles.bar, styles[`part${i}`])} d={d} />
      ))}
    </>
  ),
  turn: (
    <g className={styles.arrows}>
      <path className={styles.over} d="M4 4v5h5M4.6 9A8 8 0 0 1 20 11" />
      <path className={styles.under} d="M20 20v-5h-5M19.4 15A8 8 0 0 1 4 13" />
    </g>
  ),
};

/**
 * Icon of a service with a gesture of its own. The card sets `--on` to 1 while
 * the pointer or the keyboard is on it; `open` plays the full gesture once.
 */
export function ServiceIcon({
  motion,
  open,
}: Pick<ServiceDetails, "motion"> & { open: boolean }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      data-open={open || undefined}
      className={cx(styles.icon, "size-5")}
    >
      {icons[motion]}
    </svg>
  );
}
