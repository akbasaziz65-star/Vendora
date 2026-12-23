"use client";

import type { ReactNode } from "react";
import { SymbolShapes } from "@/components/marketing/artParts";
import { cx } from "@/lib/cx";
import styles from "./Auth.module.css";
import { attachAuthMotion } from "./authMotion";
import { SheetArt } from "./SheetArt";
import { useAuthPage } from "./useAuthPage";

/**
 * Everything here outlives a page change, only the form is replaced. The
 * attribute decides where column and panel rest, also without JavaScript.
 */
export function AuthStage({ children, visual }: { children: ReactNode; visual: ReactNode }) {
  return (
    <div
      ref={attachAuthMotion}
      data-auth={useAuthPage()}
      className={cx(
        styles.shell,
        "m-frame grid min-h-[calc(100svh-2*var(--spacing-frame))] rounded-xl bg-ground lg:grid-cols-[683fr_728fr]",
      )}
    >
      <div
        data-column=""
        className={cx(
          styles.column,
          "flex min-w-0 flex-col px-gutter pt-4 pb-3 lg:px-12 lg:py-7",
        )}
      >
        {children}
      </div>
      {visual}
      {/* Phones and tablets: crosses the form while the page changes. */}
      <SheetArt id="auth-wipe" backClass="fill-accent" className={cx(styles.wipe, "text-info")}>
        <g data-mark="">
          <g transform="translate(-12 -11)">
            <SymbolShapes body="ink" />
          </g>
        </g>
      </SheetArt>
    </div>
  );
}
