import { clamp, createFrame, shapePaths, showPiece } from "@/components/marketing/geometry";
import { createGlide } from "@/components/marketing/glide";
import { createCardSwing } from "@/components/product-pages/pricing/cardSwing";
import { createLoop } from "@/lib/motion";
import { watchVisits } from "../overview/visits";

/** Corner of a card, --radius-lg, and the middle of its 2px line. */
const radius = 22;
const inset = 1;

/** Ref callback for the list of plans. The cards hang loose as on the price page. */
export function watchDeck(deck: HTMLUListElement | null): (() => void) | undefined {
  if (!deck) return undefined;
  const cards = Array.from(deck.querySelectorAll<HTMLElement>("[data-plan]"));
  const parts = cards.flatMap((card) => [createCardSwing(card), createCardLine(card)]);
  return () => {
    for (const part of parts) part.destroy();
  };
}

/**
 * The outline of a card follows the mouse: both ends run from where it came in
 * until they meet, and later drain where it went out. The recommended plan is
 * outlined once when it is seen and keeps its line.
 */
function createCardLine(card: HTMLElement) {
  const svg = card.querySelector<SVGSVGElement>("[data-line]");
  const line = svg?.querySelector("path");
  if (!svg || !line) return { destroy: () => undefined };
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const off = new AbortController();
  const { signal } = off;
  const rest = "featured" in card.dataset ? 1 : 0;
  const drawn = createGlide();
  let frame = createFrame(100, 100, radius, inset);
  let start = 0;
  let near = false;

  function measure() {
    frame = createFrame(card.offsetWidth, card.offsetHeight, radius, inset);
    shapePaths([line!], frame);
  }

  function render() {
    const size = clamp(drawn.value);
    svg!.style.visibility = size > 0.001 ? "visible" : "";
    showPiece(line!, frame, start - (size * frame.length) / 2, size * frame.length);
  }

  const loop = createLoop((dt) => {
    drawn.step(dt);
    render();
    return !drawn.resting;
  });

  function go(target: number, seconds: number, from?: { clientX: number; clientY: number }) {
    if (drawn.value <= 0.001) measure();
    // Closed or not there: the seam may move without anybody seeing it.
    if (from && (drawn.value <= 0.001 || drawn.value >= 0.999)) {
      const box = card.getBoundingClientRect();
      start = frame.nearest({ x: from.clientX - box.left, y: from.clientY - box.top });
    }
    if (motion.matches) {
      drawn.set(target);
      render();
      return;
    }
    drawn.go(target, seconds * (0.4 + 0.6 * Math.abs(target - drawn.value)));
    loop.start();
  }

  card.addEventListener("pointerenter", (event) => {
    if (event.pointerType !== "mouse") return;
    near = true;
    go(1, 0.8, event);
  }, { signal });
  card.addEventListener("pointerleave", (event) => {
    if (!near) return;
    near = false;
    if (!rest) go(0, 0.6, event);
  }, { signal });

  const unwatch = rest ? watchVisits(card, 0.5, (here) => here && go(1, 1.3)) : undefined;
  const sizes = typeof ResizeObserver === "undefined" ? undefined : new ResizeObserver(() => {
    if (drawn.value <= 0.001) return;
    measure();
    render();
  });
  sizes?.observe(card);

  return {
    destroy() {
      off.abort();
      loop.stop();
      unwatch?.();
      sizes?.disconnect();
    },
  };
}
