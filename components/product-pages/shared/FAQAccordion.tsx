"use client";

import { useId, useState } from "react";
import { Reveal } from "@/components/marketing/Reveal";
import { cx } from "@/lib/cx";
import { ToggleIcon } from "./ToggleIcon";
import { useKeepInPlace } from "./useKeepInPlace";

export type FAQItem = {
  /** Stable name for keys and element ids. */
  id: string;
  question: string;
  answer: string;
};

/** Questions with one open answer at most. The first one starts open. */
export function FAQAccordion({ items }: { items: readonly FAQItem[] }) {
  const baseId = useId();
  const [openId, setOpenId] = useState<string | null>(items[0]?.id ?? null);
  const keepInPlace = useKeepInPlace();

  return (
    <ul className="grid gap-3 [overflow-anchor:none]">
      {items.map(({ id, question, answer }) => {
        const open = id === openId;
        const answerId = `${baseId}-${id}`;

        return (
          <Reveal
            as="li"
            key={id}
            delay={50}
            className="animate-fade-up rounded-lg bg-card"
          >
            <h3>
              <button
                type="button"
                aria-expanded={open}
                aria-controls={answerId}
                onClick={(event) => {
                  keepInPlace(event.currentTarget);
                  setOpenId(open ? null : id);
                }}
                className="group/toggle flex w-full items-center justify-between gap-4 rounded-lg p-5 text-left text-base leading-snug font-medium md:px-6"
              >
                {question}
                <ToggleIcon open={open} size="sm" />
              </button>
            </h3>
            {/* A closed answer leaves the layout and the tab order. Without
                JavaScript all answers are open. */}
            <div
              id={answerId}
              className={cx(
                "px-5 pb-5 [--enter-delay:0ms] md:pr-15 md:pb-6 md:pl-6",
                !open && "hidden noscript:block",
              )}
            >
              <p className="animate-fade-up text-sm text-pretty text-body">
                {answer}
              </p>
            </div>
          </Reveal>
        );
      })}
    </ul>
  );
}
