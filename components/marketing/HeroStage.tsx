"use client";

import type { ReactNode } from "react";
import styles from "./Hero.module.css";
import { watchStage } from "./heroStageMotion";

/** Thin client shell. Nothing in here renders again after the first time. */
export function HeroStage({ children }: { children: ReactNode }) {
  return (
    <div className={styles.stage} data-phase="waiting" ref={watchStage}>
      {children}
      <span data-lens="" aria-hidden="true" className={styles.lens} />
    </div>
  );
}
