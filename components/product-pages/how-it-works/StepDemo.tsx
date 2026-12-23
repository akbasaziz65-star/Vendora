"use client";

import { useId, useState, useSyncExternalStore } from "react";
import type { CSSProperties, KeyboardEvent, ReactNode } from "react";
import { Reveal } from "@/components/marketing/Reveal";
import { Button } from "@/components/ui/Button";
import { cx } from "@/lib/cx";
import { ChevronLeftIcon, ChevronRightIcon } from "../shared/icons";
import styles from "./StepDemo.module.css";
import { stepLinks, type StepId } from "./stepLinks";
import { ProductIllustration } from "./ProductIllustration";
import { useProductTransfer } from "./useProductTransfer";
import { useStepIndicator } from "./useStepIndicator";

export type DemoStep = {
  id: StepId;
  title: string;
  text: string;
  /** May stay a Server Component. Rows inside it use `row` from demoRow.ts. */
  preview: ReactNode;
};

function subscribe(onChange: () => void) {
  window.addEventListener("hashchange", onChange);
  window.addEventListener("popstate", onChange);
  window.addEventListener("vendora:step", onChange);
  return () => {
    window.removeEventListener("hashchange", onChange);
    window.removeEventListener("popstate", onChange);
    window.removeEventListener("vendora:step", onChange);
  };
}

const readStep = () => window.location.hash.slice(1);
const defaultStep = () => "";

/**
 * Steps on the left, the matching preview on the right. The visitor changes
 * the step; it never advances on its own. The steps are vertical tabs.
 */
export function StepDemo({ steps }: { steps: readonly DemoStep[] }) {
  const baseId = useId();
  const fragment = useSyncExternalStore(subscribe, readStep, defaultStep);
  const current = Math.max(0, steps.findIndex(step => stepLinks[step.id] === fragment));
  const stage = useProductTransfer(steps[current]?.id);
  const list = useStepIndicator(current);
  // Only for the arrow buttons: a tab already announces itself.
  const [announcement, setAnnouncement] = useState("");

  const tabId = (id: string) => `${baseId}-tab-${id}`;
  const panelId = (id: string) => `${baseId}-panel-${id}`;

  function go(next: number, announce = true) {
    if (next < 0 || next >= steps.length) return;
    // Keep the selected example shareable without scrolling on each arrow key
    // or filling browser history with individual tab selections.
    window.history.replaceState(null, "", `#${stepLinks[steps[next].id]}`);
    window.dispatchEvent(new Event("vendora:step"));
    setAnnouncement(announce ? `Adım ${next + 1}: ${steps[next].title}` : "");
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.73fr)]">
      <div>
        <div
          ref={list}
          role="tablist"
          aria-label="Adımlar"
          aria-orientation="vertical"
          onKeyDown={moveFocus}
          style={
            { "--step": current, "--count": steps.length } as CSSProperties
          }
          className={cx(
            styles.steps,
            "relative isolate grid auto-rows-fr",
          )}
        >
          <span
            aria-hidden="true"
            data-indicator=""
            className={cx(
              styles.indicator,
              "pointer-events-none absolute inset-x-0 top-0 -z-10 rounded-lg bg-ink",
            )}
          />
          {steps.map((step, index) => (
            <button
              key={step.id}
              type="button"
              role="tab"
              id={tabId(step.id)}
              aria-selected={index === current}
              aria-controls={panelId(step.id)}
              tabIndex={index === current ? 0 : -1}
              onClick={() => go(index, false)}
              className="group/step relative grid items-center rounded-lg text-left forced-colors:aria-selected:underline"
            >
              {/* White surface, under the sliding dark one. */}
              <span
                aria-hidden="true"
                className="absolute inset-0 -z-20 rounded-lg bg-card"
              />
              <span
                aria-hidden="true"
                className="absolute inset-0 -z-20 rounded-lg opacity-0 shadow-float transition-motion group-hover/step:opacity-100"
              />
              {/* Light and dark text crossfade while the surface moves. */}
              <span className="grid px-5 py-5 transition-motion motion-safe:group-active/step:scale-98">
                <StepLabel step={step} number={index + 1} />
                <StepLabel step={step} number={index + 1} selected />
              </span>
            </button>
          ))}
        </div>

        <div className={cx(styles.controls, "mt-5 flex animate-fade-up items-center gap-3 [--enter-delay:250ms] noscript:hidden")}>
          {/* aria-disabled keeps the focus when the last step is reached. */}
          <Button
            iconOnly
            variant="secondary"
            aria-label="Önceki adım"
            aria-disabled={current === 0}
            onClick={() => go(current - 1)}
            className="aria-disabled:opacity-50"
          >
            <ChevronLeftIcon />
          </Button>
          <Button
            iconOnly
            aria-label="Sonraki adım"
            aria-disabled={current === steps.length - 1}
            onClick={() => go(current + 1)}
            className="aria-disabled:opacity-50"
          >
            <ChevronRightIcon />
          </Button>
          <p aria-hidden="true" className="ml-1 flex items-center gap-1 text-ui text-muted tabular-nums">
            <span className={styles.digit} key={current}>{current + 1}</span> / {steps.length}
          </p>
          <p role="status" className="sr-only">
            {announcement}
          </p>
        </div>
      </div>

      <Reveal className={cx(styles.stage, "grid min-w-0 rounded-xl bg-card [--enter-delay:200ms]")}>
        <div ref={stage} className="relative grid min-w-0 grid-cols-1 lg:min-h-120">
          {/* Anchor outside the inert panels, including before hydration. */}
          {steps.map(step => (
            <span
              key={step.id}
              aria-hidden="true"
              id={stepLinks[step.id]}
              className="pointer-events-none absolute top-0 left-0 size-px max-lg:scroll-mt-20"
            />
          ))}
          {steps.map((step, index) => (
            <div
              key={step.id}
              role="tabpanel"
              id={panelId(step.id)}
              aria-labelledby={tabId(step.id)}
              tabIndex={0}
              // Out of the tab order and the accessibility tree.
              inert={index !== current}
              data-scene={step.id}
              data-active={index === current ? "" : undefined}
              className={cx(
                styles.preview,
                "col-start-1 row-start-1 flex min-w-0 flex-col rounded-xl p-5 md:p-7",
              )}
            >
              {step.preview}
            </div>
          ))}
          {/* The copy that travels between photo and draft, see cupFlight.ts. */}
          <span aria-hidden="true" data-flight-shadow="" className={styles.flightShadow} />
          <span aria-hidden="true" data-flight="" className={styles.flight}>
            <ProductIllustration className="block w-full" />
          </span>
        </div>
      </Reveal>
    </div>
  );
}

function StepLabel({
  step,
  number,
  selected = false,
}: {
  step: DemoStep;
  number: number;
  /** The light copy for the dark surface. */
  selected?: boolean;
}) {
  return (
    <span
      aria-hidden={selected || undefined}
      className={cx(
        "col-start-1 row-start-1 flex min-w-0 items-center gap-4 transition-motion",
        selected
          ? "text-white opacity-0 group-aria-selected/step:opacity-100"
          : "group-aria-selected/step:opacity-0",
      )}
    >
      <span
        aria-hidden="true"
        className={cx(
          styles.badge,
          "grid size-11 shrink-0 place-items-center rounded-full font-serif text-[1.375rem] leading-none transition-motion motion-safe:group-hover/step:scale-105",
          selected ? "bg-accent text-ink" : "bg-fill text-body",
        )}
      >
        {String(number).padStart(2, "0")}
      </span>
      <span className="min-w-0">
        <span className="block text-title">{step.title}</span>
        <span
          className={cx(
            "block text-ui",
            selected ? "text-on-dark-muted" : "text-muted",
          )}
        >
          {step.text}
        </span>
      </span>
    </span>
  );
}

/** Arrow keys, Home and End. The selection follows the focus. */
function moveFocus(event: KeyboardEvent<HTMLDivElement>) {
  if (event.altKey || event.ctrlKey || event.metaKey) return;
  const tabs = [
    ...event.currentTarget.querySelectorAll<HTMLButtonElement>('[role="tab"]'),
  ];
  const index = tabs.findIndex((tab) => tab === document.activeElement);
  if (index === -1) return;

  let next: number;
  if (event.key === "ArrowDown" || event.key === "ArrowRight")
    next = (index + 1) % tabs.length;
  else if (event.key === "ArrowUp" || event.key === "ArrowLeft")
    next = (index - 1 + tabs.length) % tabs.length;
  else if (event.key === "Home") next = 0;
  else if (event.key === "End") next = tabs.length - 1;
  else return;

  event.preventDefault();
  tabs[next].focus();
  tabs[next].click();
}
