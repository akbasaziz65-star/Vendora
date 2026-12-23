"use client";

import { useId, useLayoutEffect, useRef, useState } from "react";
import { Reveal } from "@/components/marketing/Reveal";
import { cx } from "@/lib/cx";
import styles from "./FAQAccordion.module.css";
import { createFaqMotion, type FaqMotion } from "./faqMotion";
import { ToggleIcon } from "./ToggleIcon";
import { useKeepInPlace } from "./useKeepInPlace";

export type FAQItem = {
  /** Stable name for keys and element ids. */
  id: string;
  question: string;
  answer: string;
};

/**
 * Questions with one open answer at most. The first one starts open. React
 * only decides which one that is; faqMotion.ts moves the rows and finds their
 * parts by `data-part`.
 */
export function FAQAccordion({ items }: { items: readonly FAQItem[] }) {
  const baseId = useId();
  const [openId, setOpenId] = useState<string | null>(items[0]?.id ?? null);
  const list = useRef<HTMLUListElement>(null);
  const motion = useRef<FaqMotion | null>(null);
  const keepInPlace = useKeepInPlace();

  useLayoutEffect(() => {
    if (!list.current) return;
    const rows = createFaqMotion(list.current);
    motion.current = rows;
    return () => {
      motion.current = null;
      rows.destroy();
    };
  }, []);

  // useKeepInPlace runs first, so the new places include its scroll correction.
  useLayoutEffect(() => {
    motion.current?.play();
  }, [openId]);

  return (
    <ul ref={list} className="grid gap-3 [overflow-anchor:none]">
      {items.map(({ id, question, answer }) => {
        const open = id === openId;
        const answerId = `${baseId}-${id}`;

        return (
          <Reveal
            as="li"
            key={id}
            delay={50}
            className={cx(styles.row, open && styles.open)}
          >
            <span aria-hidden="true" data-part="paper" className={styles.paper} />
            <h3 data-part="head" className={styles.head}>
              <button
                type="button"
                aria-expanded={open}
                aria-controls={answerId}
                onClick={(event) => {
                  keepInPlace(event.currentTarget);
                  motion.current?.capture();
                  setOpenId(open ? null : id);
                }}
                className="group/toggle flex w-full items-center justify-between gap-4 rounded-lg p-5 text-left text-base leading-snug font-medium md:px-6"
              >
                <span className={styles.question}>{question}</span>
                <ToggleIcon open={open} size="sm" className={styles.toggle} />
              </button>
            </h3>
            {/* A closed answer leaves the layout and the tab order. Without
                JavaScript all answers are open. */}
            <div
              id={answerId}
              data-part="answer"
              className={cx(
                "px-5 pb-5 md:pr-15 md:pb-6 md:pl-6",
                !open && "hidden noscript:block",
              )}
            >
              <p className="text-sm text-pretty text-body">{answer}</p>
            </div>
          </Reveal>
        );
      })}
    </ul>
  );
}
