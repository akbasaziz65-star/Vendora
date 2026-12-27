"use client";

import { useLayoutEffect, useRef } from "react";
import { SlidingIndicator, slideIndicator } from "@/components/ui/SlidingIndicator";
import { cx } from "@/lib/cx";
import frame from "./PanelFrame.module.css";

type Choice<T extends string> = { value: T; label: string; count?: number };

/**
 * One of a few values. `filter` narrows a list down (dark pill, with numbers),
 * `setting` is a value of its own (white pill). The pill slides between them.
 */
export function ChoiceBar<T extends string>({
  label,
  choices,
  value,
  onChange,
  look = "filter",
}: {
  /** Names the group for screen readers. */
  label: string;
  choices: readonly Choice<T>[];
  value: T;
  onChange: (value: T) => void;
  look?: "filter" | "setting";
}) {
  const group = useRef<HTMLDivElement>(null);
  const previous = useRef(value);
  const filter = look === "filter";

  useLayoutEffect(() => {
    const last = previous.current;
    if (last === value) return;
    previous.current = value;
    const find = (name: string) => group.current?.querySelector<HTMLElement>(`[data-value="${name}"]`);
    const from = find(last);
    const to = find(value);
    if (from && to) slideIndicator(from, to);
  }, [value]);

  return (
    <div
      ref={group}
      role="group"
      aria-label={label}
      className={cx("isolate flex w-fit max-w-full flex-wrap rounded-xl p-1", filter ? "bg-card" : "bg-track")}
    >
      {choices.map((choice) => (
        <button
          key={choice.value}
          type="button"
          data-value={choice.value}
          aria-pressed={choice.value === value}
          onClick={() => onChange(choice.value)}
          className={cx(
            "group/choice relative flex min-h-11 items-center gap-2 rounded-lg px-4 text-ui font-medium text-body forced-colors:aria-pressed:underline",
            filter ? "aria-pressed:text-white" : "aria-pressed:text-ink",
          )}
        >
          <SlidingIndicator
            className={cx(
              "group-aria-pressed/choice:visible",
              filter ? "text-ink" : "text-card [filter:drop-shadow(var(--shadow-tab))]",
            )}
          />
          {choice.label}
          {choice.count !== undefined && (
            <span
              key={choice.count}
              className={cx(
                frame.badge,
                "grid h-6 min-w-6 place-items-center rounded-full bg-fill px-1.5 text-2xs font-semibold text-ink group-aria-pressed/choice:bg-accent",
              )}
            >
              {choice.count}
            </span>
          )}
        </button>
      ))}
    </div>
  );
}

export const tones = [
  { value: "friendly", label: "Samimi" },
  { value: "formal", label: "Resmi" },
] as const;
