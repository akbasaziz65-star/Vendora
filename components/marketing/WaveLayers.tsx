import type { ReactNode } from "react";
import { cx } from "@/lib/cx";
import styles from "./HeroActions.module.css";

/**
 * Inverted copy of a dark button that opens as a circle. `sizer` is the label
 * underneath: it reserves the same width, so the arrow stays in one place
 * while the edge passes over it. Pass `waveHandlers` to the button.
 */
export function WaveLayers({
  sizer,
  icon,
  children,
}: {
  sizer: string;
  icon: ReactNode;
  children: ReactNode;
}) {
  return (
    <>
      <span aria-hidden="true" data-wave="" className={cx(styles.wave, styles.edge)} />
      <span aria-hidden="true" data-wave="" className={cx(styles.wave, styles.invert)}>
        <span className={styles.swap}>
          <span className="invisible">{sizer}</span>
          <span>{children}</span>
        </span>
        <span className={styles.go}>{icon}</span>
      </span>
    </>
  );
}
