import { prefersReducedMotion } from "@/lib/motion";
import styles from "./AskTwice.module.css";
import { makeRoom } from "./makeRoom";

const easing = "cubic-bezier(.2,.7,.2,1)";
/** Corner of the card, --radius-xl. */
const corner = 28;

/** Height of a card right before its button and its question change places. */
const heights = new WeakMap<HTMLElement, number>();

/** What React has just taken away is seen off by a copy without any function. */
function seeOff(node: HTMLElement, place: HTMLElement, { left, top, width }: { left: number; top: number; width: number }, end: Keyframe) {
  const copy = node.cloneNode(true) as HTMLElement;
  copy.inert = true;
  copy.setAttribute("aria-hidden", "true");
  copy.classList.add(styles.gone);
  Object.assign(copy.style, { left: `${left}px`, top: `${top}px`, width: `${width}px` });
  place.append(copy);
  const farewell = copy.animate([{ opacity: 1, transform: "none" }, { opacity: 0, ...end }], {
    duration: 180,
    easing: "ease-in",
    fill: "forwards",
  });
  farewell.onfinish = farewell.oncancel = () => copy.remove();
}

const placeOf = ({ offsetLeft: left, offsetTop: top, offsetWidth: width }: HTMLElement) => ({ left, top, width });

/** The layout has its new size at once. Only what is seen opens or folds up. */
function resize(card: HTMLElement, by: number, height: number) {
  if (by > 1) {
    // The ring of a card that holds the focus is never cut off.
    const rim = card.matches(":focus-visible") ? -8 : 0;
    card.animate(
      [
        { clipPath: `inset(${rim}px ${rim}px ${by}px round ${corner}px)` },
        { clipPath: `inset(${rim}px round ${corner}px)` },
      ],
      { duration: 460, easing },
    );
  } else if (by < -1) {
    const tail = document.createElement("div");
    tail.className = styles.tail;
    tail.style.top = `${height - corner}px`;
    tail.style.height = `${corner - by}px`;
    card.append(tail);
    const fold = tail.animate(
      [{ transform: "none" }, { transform: `scaleY(${corner / (corner - by)})` }],
      { duration: 360, easing, fill: "forwards" },
    );
    fold.onfinish = fold.oncancel = () => tail.remove();
  }
}

/** Ref callback for either side of AskTwice. React mounts a new one per side. */
export function changeRoom(node: HTMLDivElement | null): (() => void) | undefined {
  const place = node?.parentElement;
  const card = node?.closest<HTMLElement>("section");
  if (!node || !place || !card) return undefined;

  const before = heights.get(card);
  heights.delete(card);
  if (before !== undefined && !prefersReducedMotion()) {
    node.dataset.fresh = "";
    const height = card.offsetHeight;
    resize(card, height - before, height);
  }

  return () => {
    // The page still looks as before: React removes the node after this.
    heights.set(card, card.offsetHeight);
    const spot = placeOf(node);
    const asked = "ask" in node.dataset;
    queueMicrotask(() => {
      if (node.isConnected || !place.isConnected || prefersReducedMotion()) return;
      seeOff(node, place, spot, { transform: `translateY(${asked ? 12 : -8}px)` });
    });
  };
}

/**
 * Ref callback for a question that opens between two other blocks. What is
 * below it makes room and comes back. The block around it uses `holdPlace`
 * and is `relative`.
 */
export function askBetween(node: HTMLDivElement | null): (() => void) | undefined {
  const place = node?.parentElement;
  if (!node || !place) return undefined;
  const giveBack = makeRoom(node);
  return () => {
    giveBack?.();
    const spot = placeOf(node);
    queueMicrotask(() => {
      if (node.isConnected || !place.isConnected || prefersReducedMotion()) return;
      seeOff(node, place, spot, { transform: "translateY(-14px) scale(.97)" });
    });
  };
}
