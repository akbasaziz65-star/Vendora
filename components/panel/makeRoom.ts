import { prefersReducedMotion } from "@/lib/motion";

/** Room that a message has just given back. Another one may take it at once. */
let freed: { place: HTMLElement; movers: Mover[] } | undefined;

type Mover = { node: HTMLElement; by: number };

/** Places that were on the page before their message came. */
const standing = new WeakSet<HTMLElement>();

/** Ref callback for the element around the message. It is called after the one inside. */
export function holdPlace(node: HTMLElement | null) {
  if (node) standing.add(node);
}

/**
 * What stands lower because of the message, and by how many pixels. The region
 * around it stays in the page, because screen readers listen to it.
 */
function moversOf(place: HTMLElement, message: HTMLElement): Mover[] {
  const after: HTMLElement[] = [];
  for (let at: Element | null = place; at && at.id !== "icerik"; at = at.parentElement) {
    for (let next = at.nextElementSibling; next; next = next.nextElementSibling) after.push(next as HTMLElement);
  }
  const tops = () => after.map((node) => node.getBoundingClientRect().top);
  const open = tops();
  message.style.display = "none";
  place.style.margin = "0";
  const closed = tops();
  message.style.display = "";
  place.style.margin = "";
  return after.map((node, i) => ({ node, by: open[i] - closed[i] })).filter(({ by }) => Math.abs(by) > 0.5);
}

/** On top of what already moves them, so quick changes add up without a jump. */
function slide(movers: Mover[], direction: 1 | -1) {
  for (const { node, by } of movers) {
    if (!node.isConnected) continue;
    node.animate([{ transform: `translateY(${direction * by}px)` }, { transform: "translateY(0)" }], {
      duration: 440,
      easing: "cubic-bezier(.2,.7,.2,1)",
      composite: "add",
    });
  }
}

/**
 * Ref callback for a message that appears between other blocks: what is below
 * it slides away and back instead of jumping. The layout is read only when the
 * message comes or goes.
 */
export function makeRoom(node: HTMLDivElement | null): (() => void) | undefined {
  const place = node?.parentElement;
  if (!place) return undefined;
  const last = freed;
  freed = undefined;
  if (standing.has(place) && !prefersReducedMotion()) {
    if (last?.place === place) slide(last.movers, 1);
    slide(moversOf(place, node), -1);
  }
  return () => {
    if (!place.isConnected || prefersReducedMotion()) return;
    const room = { place, movers: moversOf(place, node) };
    freed = room;
    queueMicrotask(() => {
      if (freed !== room) return;
      freed = undefined;
      slide(room.movers, 1);
    });
  };
}
