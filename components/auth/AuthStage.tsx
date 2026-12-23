"use client";

import { useSelectedLayoutSegment } from "next/navigation";
import type { ReactNode } from "react";
import { cx } from "@/lib/cx";
import styles from "./Auth.module.css";
import { attachAuthMotion } from "./authMotion";

/** The two slots survive a route change. Only the heading and form are replaced. */
export function AuthStage({ children, visual }: { children: ReactNode; visual: ReactNode }) {
  const signup = useSelectedLayoutSegment() === "kayit";

  return (
    <div
      ref={attachAuthMotion}
      data-auth={signup ? "signup" : "login"}
      className={cx(
        styles.shell,
        "m-frame grid min-h-[calc(100svh-2*var(--spacing-frame))] rounded-xl bg-ground lg:grid-cols-[683fr_728fr]",
      )}
    >
      <div className={cx(styles.account, "flex min-w-0 flex-col px-gutter pt-4 pb-3 lg:px-12 lg:py-7")}>
        {children}
      </div>
      {visual}
    </div>
  );
}
