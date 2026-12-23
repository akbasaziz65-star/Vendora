import { useLayoutEffect, useRef } from "react";
import { prefersReducedMotion } from "@/lib/motion";
import { useKeepInPlace } from "../shared/useKeepInPlace";
import styles from "./Services.module.css";

type Selection = {
  card: HTMLElement;
  start: DOMRect;
};

/**
 * Set the grid to its final layout once. The surface expands from the old
 * column and the two ends of the header follow it without stretching text.
 */
export function useServiceExpansion() {
  const keepInPlace = useKeepInPlace();
  const selection = useRef<Selection | null>(null);

  // useKeepInPlace runs first, so these measurements include scroll correction.
  useLayoutEffect(() => {
    const next = selection.current;
    selection.current = null;
    if (!next || prefersReducedMotion()) return;
    const { card, start } = next;
    const end = card.getBoundingClientRect();
    if (!end.width || !start.width || !card.animate) return;
    const opening = card.querySelector('button[aria-expanded="true"]');
    const animations: Animation[] = [];
    const timing = { duration: 560, easing: "cubic-bezier(.22,.78,.18,1)" };

    function move(element: Element, x: number) {
      if (Math.abs(x) < 1) return;
      animations.push(element.animate(
        [{ translate: `${x}px 0` }, { translate: "0 0" }], timing,
      ));
    }

    if (opening) {
      const left = Math.max(0, start.left - end.left);
      const right = Math.max(0, end.right - start.right);
      const bottom = Math.max(0, end.height - start.height);
      // Clip only the paint layer. The focused link, button and focus outline
      // are always available, even during a second press.
      const paper = card.querySelector(`.${styles.paper}`);
      if (paper) {
        animations.push(paper.animate([
          { clipPath: `inset(0px ${right}px ${bottom}px ${left}px round var(--radius-xl))` },
          { clipPath: "inset(0px 0px 0px 0px round var(--radius-xl))" },
        ], timing));
      }
      for (const item of card.querySelectorAll("[data-start]")) move(item, left);
      const endCap = card.querySelector("[data-end]");
      if (endCap) move(endCap, -right);
    } else {
      animations.push(card.animate([
        { transform: "translateY(-4px) scale(.986)" },
        { transform: "translateY(0) scale(1)" },
      ], { duration: 380, easing: "cubic-bezier(.2,.85,.3,1.18)" }));
    }

    const first = animations[0];
    if (!first) return;
    const panel = card.querySelector(`.${styles.panel}`);
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    function stop() {
      first.removeEventListener("finish", stop);
      panel?.removeEventListener("focusin", stop);
      motion.removeEventListener("change", stop);
      window.removeEventListener("resize", stop);
      for (const animation of animations) animation.cancel();
    }
    first.addEventListener("finish", stop);
    panel?.addEventListener("focusin", stop);
    motion.addEventListener("change", stop);
    window.addEventListener("resize", stop);
    return stop;
  });

  return (button: HTMLButtonElement) => {
    const card = button.closest<HTMLElement>("[data-service-card]");
    if (card) selection.current = { card, start: card.getBoundingClientRect() };
    keepInPlace(button);
  };
}
