"use client";

import type { ComponentPropsWithoutRef } from "react";

export type RevealProps = ComponentPropsWithoutRef<"div"> & {
  as?: "div" | "li";
  /** Extra wait in ms once the block is in view. */
  delay?: 50 | 100 | 150;
};

/**
 * Holds back the `animate-*` classes on this block and inside it until it
 * scrolls into view, once. Its content may stay a Server Component.
 *
 * The server sends the block visible. Only the code below hides it, and only
 * while it is still under the screen. Without JavaScript or the observer, and
 * after a jump to an anchor, it is simply there. The styles are in motion.css.
 */
export function Reveal({ as = "div", delay, ...props }: RevealProps) {
  const Tag = as as "div"; // both tags take the same attributes
  return <Tag {...props} data-delay={delay} ref={watch} />;
}

/** Wait between blocks that come into view together. */
const step = 50;

/** One observer for the whole page. */
let observer: IntersectionObserver | undefined;

/** Ref callback: React runs the returned cleanup when the block is removed. */
function watch(block: HTMLElement | null): (() => void) | undefined {
  if (!block || typeof IntersectionObserver === "undefined") return undefined;

  // A block starts when its top is 64px above the lower edge of the screen.
  observer ??= new IntersectionObserver(report, {
    rootMargin: "0px 0px -64px",
  });
  observer.observe(block);
  return () => observer?.unobserve(block);
}

function report(entries: IntersectionObserverEntry[]) {
  let order = 0;

  for (const { target, isIntersecting, boundingClientRect } of entries) {
    const block = target as HTMLElement;

    if (block.dataset.reveal === "waiting") {
      if (!isIntersecting) continue;
      const delay = Number(block.dataset.delay ?? 0) + order++ * step;
      block.style.setProperty("--enter-delay", `${delay}ms`);
      delete block.dataset.reveal; // the animations start now
    } else if (boundingClientRect.top > window.innerHeight) {
      // First report, still under the screen: nobody sees it disappear.
      block.dataset.reveal = "waiting";
      continue;
    }

    observer?.unobserve(block);
  }
}
