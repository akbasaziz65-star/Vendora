import {
  createLoop,
  isSettled,
  prefersReducedMotion,
  spring,
  stepSpring,
} from "@/lib/motion";
import type { Spring } from "@/lib/motion";

type Row = { node: HTMLElement; top: number; x: Spring; y: Spring };

/**
 * The rows of the form hang together like a chain. When the page pulls at the
 * first one, the others follow one after another. When a message appears or
 * goes, the rows under it glide to their new place instead of jumping. Only the
 * rows move; what is written in the fields is never read.
 */
export function createRows(main: HTMLElement) {
  let form: HTMLFormElement | null = null;
  let rows: Row[] = [];
  let pull = 0;

  function read(start?: number) {
    const before = rows;
    form = main.querySelector("form");
    const nodes = form?.querySelectorAll<HTMLElement>(":scope > :not(.sr-only)") ?? [];
    rows = Array.from(nodes, (node, i) => ({
      node,
      top: node.offsetTop,
      x: spring(start ?? before[i]?.x.value ?? pull),
      y: spring(),
    }));
  }

  const loop = createLoop((dt) => {
    let ahead = pull;
    let moving = false;
    for (const { x, y } of rows) {
      stepSpring(x, ahead, 620, 0.78, dt);
      stepSpring(y, 0, 400, 0.84, dt);
      if (!isSettled(x, pull, 0.05) || !isSettled(y, 0, 0.05)) moving = true;
      ahead = x.value;
    }
    const plain = !moving && !pull;
    for (const { node, x, y } of rows) {
      node.style.transform = plain
        ? ""
        : `translate(${x.value.toFixed(2)}px, ${y.value.toFixed(2)}px)`;
    }
    return moving;
  });

  const observer = new MutationObserver(() => {
    if (main.querySelector("form") !== form) return read();
    const still = prefersReducedMotion();
    for (const row of rows) {
      const { offsetTop } = row.node;
      if (offsetTop === row.top) continue;
      if (!still) row.y.value += row.top - offsetTop;
      row.top = offsetTop;
      loop.start();
    }
  });
  observer.observe(main, { childList: true, subtree: true });

  // Lines that wrap in another way have moved without a message.
  const sizes = new ResizeObserver(() => {
    for (const row of rows) row.top = row.node.offsetTop;
  });
  sizes.observe(main);
  read();

  return {
    /** Moves the first row aside, in px. */
    pull(distance: number) {
      if (distance === pull) return;
      pull = distance;
      loop.start();
    },
    /** For the form of a new page. Without a start it takes over the movement. */
    renew: read,
    /** Everything at its place, now. */
    clear() {
      loop.stop();
      pull = 0;
      for (const { node, x, y } of rows) {
        Object.assign(x, spring());
        Object.assign(y, spring());
        node.style.transform = "";
      }
    },
    destroy() {
      observer.disconnect();
      sizes.disconnect();
      this.clear();
    },
  };
}
