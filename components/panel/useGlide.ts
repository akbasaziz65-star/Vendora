import { useEffect, useLayoutEffect, useRef } from "react";
import { prefersReducedMotion } from "@/lib/motion";
import styles from "./Glide.module.css";

/** What the seller has decided about the rows that change next. */
type Decision = "approved" | "rejected" | "restored";

type Place = { node: HTMLElement; x: number; y: number; width: number; height: number };

const easing = "cubic-bezier(.2,.7,.2,1)";
/** ms between two rows that do the same thing. */
const step = 45;
/** Rows that wait for each other. The rest goes together with the last one. */
const most = 6;
/** More copies than this would not be seen, only slow the page down. */
const copies = 12;

let decision: { kind: Decision; at: number } | undefined;

/**
 * Call it right before rows leave or come back because of a decision. The list
 * then shows which one it was. Rows that a filter takes away just fade.
 */
export function announce(kind: Decision) {
  decision = { kind, at: performance.now() };
}

/** Read once, and only by the change that follows at once. */
function takeDecision() {
  const last = decision;
  decision = undefined;
  return last && performance.now() - last.at < 1000 ? last.kind : undefined;
}

/** Where the rows rest. Transforms do not count, so a gliding row is no trouble. */
function placesIn(root: HTMLElement | null) {
  const places = new Map<string, Place>();
  for (const node of root?.querySelectorAll<HTMLElement>("[data-row]") ?? []) {
    places.set(node.dataset.row!, {
      node,
      x: node.offsetLeft,
      y: node.offsetTop,
      width: node.offsetWidth,
      height: node.offsetHeight,
    });
  }
  return places;
}

/**
 * For a list that loses or gains rows. Those that stay glide to their new place,
 * also when they were still on their way; new ones come in one after the other,
 * and the ones that leave are seen off by a copy. Every row needs `data-row` and
 * the list `relative`. Put the returned ref on the list.
 */
export function useGlide<T extends HTMLElement>(rows: readonly string[]) {
  const list = useRef<T>(null);
  const places = useRef<Map<string, Place>>(undefined);
  const key = rows.join();

  useLayoutEffect(() => {
    const root = list.current;
    const before = places.current;
    const now = placesIn(root);
    places.current = now;
    const reason = takeDecision();
    if (!root || !before || prefersReducedMotion()) return;

    // Read everything first. A row that is still gliding starts from where it is seen.
    const moves = [...now].map(([id, place]) => {
      const last = before.get(id);
      if (!last) return { place, fresh: true, x: 0, y: 0 };
      const { m41, m42 } = place.node.getAnimations().length
        ? new DOMMatrixReadOnly(getComputedStyle(place.node).transform)
        : { m41: 0, m42: 0 };
      return { place, fresh: false, x: last.x - place.x + m41, y: last.y - place.y + m42 };
    });
    const gone = [...before].filter(([id]) => !now.has(id));
    gone.slice(0, copies).forEach(([, place], index) => seeOff(root, place, reason, Math.min(index, most) * step));

    const from =
      reason === "restored" ? `translateX(${Math.min(48, roomBeside(root, root.offsetWidth))}px) scale(.97)` : "translateY(14px) scale(.985)";
    // The gap closes when the decided card is about to be gone.
    const hold = reason && gone.length ? 170 : 0;
    let news = 0;
    let moved = 0;
    for (const { place, fresh, x, y } of moves) {
      if (fresh) {
        // The entrance of the page is over; this one takes its place.
        for (const animation of place.node.getAnimations()) animation.cancel();
        place.node.animate([{ opacity: 0, transform: from }, { opacity: 1, transform: "none" }], {
          duration: 440,
          delay: Math.min(news++, most) * step,
          easing,
          fill: "backwards",
        });
      } else if (Math.abs(x) > 0.5 || Math.abs(y) > 0.5) {
        for (const animation of place.node.getAnimations()) animation.cancel();
        place.node.animate([{ transform: `translate(${x}px, ${y}px)` }, { transform: "none" }], {
          duration: 460,
          delay: hold + Math.min(moved++, most) * 22,
          easing,
          fill: "backwards",
        });
      }
    }
  }, [key]);

  // Another window size moves the rows as well, and that is no reason to glide.
  useEffect(() => {
    const root = list.current;
    if (!root || typeof ResizeObserver === "undefined") return;
    const sizes = new ResizeObserver(() => {
      places.current = placesIn(root);
    });
    sizes.observe(root);
    return () => sizes.disconnect();
  }, []);

  return list;
}

/**
 * From `right`, counted in the list, to the edge of the screen. Nothing may go
 * further, or the page could be scrolled sideways.
 */
const roomBeside = (root: HTMLElement, right: number) =>
  Math.max(0, document.documentElement.clientWidth - root.getBoundingClientRect().left - right);

const stamp =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12 5 5L20 7"/></svg>';

/** React has taken the row away already. A copy without any function goes in its place. */
function seeOff(root: HTMLElement, { node, x, y, width, height }: Place, reason: Decision | undefined, delay: number) {
  const copy = node.cloneNode(true) as HTMLElement;
  copy.removeAttribute("data-row");
  copy.setAttribute("aria-hidden", "true");
  copy.inert = true;
  copy.classList.add(styles.copy);
  copy.dataset.reason = reason ?? "filtered";
  Object.assign(copy.style, {
    left: `${x}px`,
    top: `${y}px`,
    width: `${width}px`,
    height: `${height}px`,
    animation: "none",
  });

  if (reason === "approved") {
    const seal = document.createElement("span");
    seal.className = styles.stamp;
    seal.style.setProperty("--enter-delay", `${delay}ms`);
    seal.innerHTML = stamp;
    copy.append(seal);
  }
  root.append(copy);

  const out = Math.min(72, roomBeside(root, x + width));
  const way: Record<Decision | "filtered", [Keyframe[], number]> = {
    // Pressed down by the stamp, then sent off to the right.
    approved: [
      [
        { opacity: 1, transform: "none", easing: "ease-out" },
        { opacity: 1, transform: "scale(.972)", offset: 0.24, easing: "ease-in-out" },
        { opacity: 1, transform: "none", offset: 0.46, easing: "cubic-bezier(.5,0,.75,.4)" },
        { opacity: 0, transform: `translateX(${out}px) scale(.96)` },
      ],
      620,
    ],
    // Loses its hold on one side and drops.
    rejected: [
      [
        { opacity: 1, transform: "none", easing: "ease-out" },
        { opacity: 1, transform: "translateX(-6px) rotate(-1.4deg)", offset: 0.3, easing: "cubic-bezier(.5,0,.8,.5)" },
        { opacity: 0, transform: "translate(-22px, 44px) rotate(-6deg)" },
      ],
      480,
    ],
    restored: [[{ opacity: 1 }, { opacity: 0 }], 160],
    filtered: [[{ opacity: 1, transform: "none" }, { opacity: 0, transform: "scale(.97)" }], 170],
  };
  const [frames, duration] = way[reason ?? "filtered"];
  const farewell = copy.animate(frames, { duration, delay, easing: "ease-out", fill: "both" });
  farewell.onfinish = farewell.oncancel = () => copy.remove();
}
