"use client";

import type { ComponentPropsWithoutRef } from "react";
import { prefersReducedMotion } from "@/lib/motion";

/** Time in ms that a step gets to fade in before work arrives. */
const entrance = 420;

/**
 * A list of steps that hand work on. Every `li` says in `data-takes` how many
 * milliseconds it keeps the work. A step starts once the one before it is done
 * and it can be seen, so the story stays in order in a row and in a column,
 * however fast someone scrolls. It runs once.
 *
 * `data-work` is `ahead` until a step starts and `here` from then on. The
 * server sends neither: without JavaScript or motion the work is done.
 */
export function WorkFlow(props: ComponentPropsWithoutRef<"ol">) {
  return <ol {...props} ref={follow} />;
}

/** Ref callback: React runs the returned cleanup when the list is removed. */
function follow(list: HTMLOListElement | null): (() => void) | undefined {
  if (
    !list ||
    typeof IntersectionObserver === "undefined" ||
    prefersReducedMotion() ||
    // On the screen or above it already: it stays as it is.
    list.getBoundingClientRect().top < window.innerHeight
  ) {
    return undefined;
  }

  const steps = Array.from(list.children) as HTMLElement[];
  const ready = new Set<Element>();
  const timers = new Set<number>();
  let turn = 0;
  let busy = false;

  function wait(ms: number, then: () => void) {
    const timer = window.setTimeout(() => {
      timers.delete(timer);
      then();
    }, ms);
    timers.add(timer);
  }

  function advance() {
    const step = steps[turn];
    if (busy || !step || !ready.has(step)) return;
    busy = true;
    step.dataset.work = "here";
    wait(Number(step.dataset.takes ?? 0), () => {
      busy = false;
      turn += 1;
      advance();
    });
  }

  const observer = new IntersectionObserver(
    (entries) => {
      for (const { target, isIntersecting, boundingClientRect } of entries) {
        // A step that was scrolled past counts as seen.
        if (!isIntersecting && boundingClientRect.top > 0) continue;
        observer.unobserve(target);
        wait(entrance, () => {
          ready.add(target);
          advance();
        });
      }
    },
    { rootMargin: "0px 0px -72px" },
  );

  for (const step of steps) {
    step.dataset.work = "ahead";
    observer.observe(step);
  }

  return () => {
    observer.disconnect();
    for (const timer of timers) window.clearTimeout(timer);
    for (const step of steps) delete step.dataset.work;
  };
}
