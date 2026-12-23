"use client";

import type { ReactNode } from "react";
import styles from "./FooterMotion.module.css";
import { watchFooter } from "./footerScene";

/** Client shell around the shared footer. Only the home page uses it. */
export function FooterMotion({ children }: { children: ReactNode }) {
  return (
    <div className={styles.footer} ref={watchFooter}>
      <i aria-hidden="true" className={styles.rule} />
      <i aria-hidden="true" className={styles.bead} />
      {children}
    </div>
  );
}
