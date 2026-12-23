import { cx } from "@/lib/cx";

/**
 * The pill behind the selected item, used by Tabs and the site navigation.
 *
 * Every item renders its own and only the selected one is made visible, so CSS
 * alone puts it in the right place on first paint, after fonts load and on
 * resize. Two caps and a middle let the width animate with transforms while
 * the round ends keep their shape. The color comes from `text-*`.
 *
 * The item must be `relative` and the list around it `isolate`.
 */
export function SlidingIndicator({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      data-indicator=""
      className={cx(
        "pointer-events-none invisible absolute inset-0 -z-10 transition-motion",
        className,
      )}
    >
      <span className="absolute inset-y-0 left-0 w-11 rounded-lg bg-current" />
      <span className="absolute inset-x-5.5 inset-y-0 origin-left bg-current" />
      <span className="absolute inset-y-0 right-0 w-11 rounded-lg bg-current" />
    </span>
  );
}

/**
 * FLIP: the new indicator starts where the old one is on screen right now,
 * even in the middle of a slide, and settles into its own place. Call it in a
 * layout effect, only when the selection changes.
 */
export function slideIndicator(from: HTMLElement, to: HTMLElement) {
  const source = from.querySelector<HTMLElement>("[data-indicator]");
  const target = to.querySelector<HTMLElement>("[data-indicator]");
  if (!source || !target) return;

  const start = capRects(source);
  for (const indicator of [source, target])
    for (const part of indicator.children)
      for (const animation of part.getAnimations()) animation.cancel();
  const end = capRects(target);

  // Taken from the motion tokens; 0s when reduced motion is on.
  const style = getComputedStyle(target);
  const duration = parseFloat(style.transitionDuration) * 1000;
  if (!duration) return;

  const cap = end.left.width;
  const width = (rects: typeof end) =>
    Math.max(1, rects.right.right - rects.left.left - cap);
  const left = start.left.left - end.left.left;
  const right = start.right.right - end.right.right;
  const y = start.left.top - end.left.top;

  const transforms = [
    `translate(${left}px, ${y}px)`,
    `translate(${left}px, ${y}px) scaleX(${width(start) / width(end)})`,
    `translate(${right}px, ${y}px)`,
  ];
  transforms.forEach((transform, i) =>
    target.children[i].animate([{ transform }, { transform: "none" }], {
      duration,
      easing: style.transitionTimingFunction,
    }),
  );
}

/** Opens the indicator in its place, when there is none to come from. */
export function showIndicator(to: HTMLElement) {
  const target = to.querySelector<HTMLElement>("[data-indicator]");
  // 0s when reduced motion is on.
  if (!target || !parseFloat(getComputedStyle(target).transitionDuration)) return;
  target.animate(
    [
      { opacity: 0, scale: ".5 .7", easing: "cubic-bezier(.3, .6, .3, 1)" },
      { opacity: 1, scale: "1.04 1.03", offset: 0.6, easing: "ease-in-out" },
      { opacity: 1, scale: "1" },
    ],
    { duration: 420 },
  );
}

function capRects(indicator: HTMLElement) {
  return {
    left: indicator.children[0].getBoundingClientRect(),
    right: indicator.children[2].getBoundingClientRect(),
  };
}
