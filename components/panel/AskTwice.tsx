"use client";

import type { ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import { SwapLabel } from "@/components/ui/SwapLabel";
import { cx } from "@/lib/cx";
import styles from "./AskTwice.module.css";
import { changeRoom } from "./askMotion";

type QuestionProps = {
  question: string;
  busy: boolean;
  /** Question and answers may stand in one line. */
  inline?: boolean;
  onYes: () => void;
  onNo: () => void;
};

/** What nothing brings back is asked once more. */
export function Question({ question, busy, inline, onYes, onNo }: QuestionProps) {
  return (
    <>
      <p className={cx("min-w-0 text-sm font-medium wrap-break-word", inline ? "flex-1" : "basis-full")}>{question}</p>
      <Button size="sm" variant="destructive" disabled={busy} onClick={onYes}>
        <SwapLabel>{busy ? "Siliniyor…" : "Evet, sil"}</SwapLabel>
      </Button>
      <Button size="sm" variant="secondary" disabled={busy} onClick={onNo}>Vazgeç</Button>
    </>
  );
}

/** Red line around the card, for as long as the question is open. */
export function DangerLine({ on, radius = 28 }: {
  on: boolean;
  /** Corner of the card in px. */
  radius?: number;
}) {
  return (
    <svg aria-hidden="true" data-on={on || undefined} className={styles.line}>
      <rect width="100%" height="100%" rx={radius - 1} pathLength={1} />
    </svg>
  );
}

/**
 * A button that turns into its question. The card around it, a `section` with
 * `relative isolate`, opens for it and closes again. The line runs around the
 * card and back the same way.
 */
export function AskTwice({ asking, children, ...question }: QuestionProps & {
  asking: boolean;
  /** The button that asks. */
  children: ReactNode;
}) {
  return (
    <div className="mt-4">
      <DangerLine on={asking} />
      <div key={asking ? "ask" : "start"} ref={changeRoom} data-ask={asking || undefined} className={cx(styles.step, "flex flex-wrap items-center gap-3")}>
        {asking ? <Question {...question} /> : children}
      </div>
    </div>
  );
}
