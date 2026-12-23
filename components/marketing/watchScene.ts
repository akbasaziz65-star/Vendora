type Scene = {
  /** Part of the block that has to be visible before it starts, 0 to 1. */
  amount: number;
  /** It has come into view. */
  play?(): void;
  /** It has left the screen completely and may prepare the next visit. */
  rewind?(): void;
  /** Final state at once: reduced motion, or the reader was faster. */
  finish?(): void;
};

/**
 * Life of a block that plays when it comes into view. `data-scene` tells the
 * styles where it is: `waiting`, `playing` or `still`. The server sends none of
 * them, so without JavaScript everything is simply there.
 *
 * Only a block that is off the screen is ever hidden. Scrolling a little back
 * and forth changes nothing, and a block that holds the focus is left alone.
 */
export function watchScene(block: HTMLElement, { amount, play, rewind, finish }: Scene) {
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");

  function still() {
    if (block.dataset.scene === "still") return;
    block.dataset.scene = "still";
    finish?.();
  }

  if (typeof IntersectionObserver === "undefined") {
    still();
    return () => undefined;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      const { isIntersecting, intersectionRatio } = entries[entries.length - 1];
      const phase = block.dataset.scene;
      if (motion.matches) return still();
      if (!isIntersecting) {
        if (phase === "waiting" || block.matches(":focus-within")) return;
        block.dataset.scene = "waiting";
        rewind?.();
      } else if (!phase) {
        // Already on the screen when the page came alive: do not blink.
        still();
      } else if (phase === "waiting" && intersectionRatio >= amount) {
        block.dataset.scene = "playing";
        play?.();
      }
    },
    { threshold: [0, amount] },
  );

  /** The keyboard never waits for an entrance. */
  function skip() {
    still();
  }
  function change() {
    if (motion.matches) still();
  }

  observer.observe(block);
  block.addEventListener("focusin", skip);
  motion.addEventListener("change", change);
  return () => {
    observer.disconnect();
    block.removeEventListener("focusin", skip);
    motion.removeEventListener("change", change);
    delete block.dataset.scene;
  };
}

/** Ref callback for a heading whose choreography is CSS alone. */
export function watchHeading(block: HTMLElement | null) {
  return block ? watchScene(block, { amount: 0.6 }) : undefined;
}
