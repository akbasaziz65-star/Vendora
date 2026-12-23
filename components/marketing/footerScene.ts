import { watchScene } from "./watchScene";

/**
 * Last movement of the page: a line opens from the middle, a bead rides on it
 * to the logo, falls and becomes the pastel tip of the V. The steps are in
 * FooterMotion.module.css; only the way of the bead has to be measured.
 *
 * The shared footer and logo know nothing about it.
 */
export function watchFooter(block: HTMLDivElement | null) {
  const link = block?.querySelector<HTMLAnchorElement>('a[href="/"]');
  const body = link?.querySelector<SVGPathElement>("svg path:first-child");
  const tip = link?.querySelector<SVGPathElement>("svg path:last-child");
  if (!block || !link || !body || !tip) return undefined;

  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const unwatch = watchScene(block, {
    amount: 0.55,
    play() {
      const area = block.getBoundingClientRect();
      const target = tip.getBoundingClientRect();
      block.style.setProperty("--bead-x",
        `${(target.left + target.width / 2 - area.left - area.width / 2).toFixed(1)}px`);
      block.style.setProperty("--bead-y",
        `${(target.top + target.height / 2 - area.top).toFixed(1)}px`);
    },
  });

  let running: Animation[] = [];

  /** The two parts of the V step aside and click together again. It always
   *  finishes, so a pointer that leaves early does not cut it off. */
  const split = () => {
    if (motion.matches || running.some(({ playState }) => playState === "running")) return;
    const move = (node: SVGPathElement, out: string, back: string) =>
      node.animate(
        [
          { transform: "none", easing: "cubic-bezier(.3, .1, .3, 1)" },
          { transform: out, offset: 0.36, easing: "cubic-bezier(.5, 0, .8, .5)" },
          { transform: back, offset: 0.62, easing: "ease-in-out" },
          { transform: "none" },
        ],
        { duration: 660 },
      );
    running = [
      move(tip, "translate(-3.4px, -2.6px) rotate(-18deg)", "translate(.9px, .6px) rotate(4deg)"),
      move(body, "translate(1.8px, 1.2px) rotate(5deg)", "translate(-.5px, -.3px) rotate(-1.2deg)"),
    ];
  };
  function enter(event: PointerEvent) {
    if (event.pointerType !== "touch") split();
  }
  function focus() {
    if (link?.matches(":focus-visible")) split();
  }

  link.addEventListener("pointerenter", enter);
  link.addEventListener("focus", focus);
  return () => {
    unwatch();
    running.forEach((animation) => animation.cancel());
    link.removeEventListener("pointerenter", enter);
    link.removeEventListener("focus", focus);
    block.style.removeProperty("--bead-x");
    block.style.removeProperty("--bead-y");
  };
}
