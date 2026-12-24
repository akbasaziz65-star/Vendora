import { boxIn } from "@/components/marketing/geometry";
import { createLoop, isSettled, spring, stepSpring } from "@/lib/motion";

type Side = "left" | "top" | "right" | "bottom";
const sides: readonly Side[] = ["left", "top", "right", "bottom"];

/** The edge in front runs ahead, so the light stretches a little on its way. */
const ahead = 420;
const behind = 210;

/**
 * Ref callback for RowGlow. The light has four edges on springs of their own.
 * Out of the dark it opens from the left end of the row; while it still glows
 * it moves on from where it is. Rows are measured when the mouse gets to them,
 * never while it moves.
 */
export function watchRows(node: HTMLElement | null): (() => void) | undefined {
  const box = node?.parentElement;
  const rows = node?.dataset.rows;
  if (!node || !box || !rows) return undefined;
  const light = node;
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const off = new AbortController();
  const { signal } = off;

  const edges = { left: spring(), top: spring(), right: spring(), bottom: spring() };
  const goals = { left: 0, top: 0, right: 0, bottom: 0 };
  const force = { left: behind, top: behind, right: ahead, bottom: ahead };
  const shine = spring();
  let row: HTMLElement | undefined;
  let size = { width: 0, height: 0 };
  let round = "0px";

  function render() {
    const { left, top, right, bottom } = edges;
    const px = (value: number) => `${value.toFixed(1)}px`;
    light.style.opacity = shine.value.toFixed(3);
    light.style.clipPath =
      `inset(${px(top.value)} ${px(size.width - right.value)} ` +
      `${px(size.height - bottom.value)} ${px(left.value)} round ${round})`;
  }

  const loop = createLoop((dt) => {
    stepSpring(shine, row ? 1 : 0, 170, 1, dt);
    let busy = !isSettled(shine, row ? 1 : 0, 0.005);
    for (const side of sides) {
      stepSpring(edges[side], goals[side], force[side], 0.92, dt);
      if (!isSettled(edges[side], goals[side], 0.1)) busy = true;
    }
    if (!busy) {
      shine.value = row ? 1 : 0;
      for (const side of sides) edges[side].value = goals[side];
    }
    render();
    if (!busy && !row) light.style.clipPath = light.style.opacity = "";
    return busy;
  });

  function lightUp(next: HTMLElement) {
    const place = boxIn(box!, next);
    // The layer may stand out around the box: every row is lit that much wider.
    const [x, y] = [-light.offsetLeft, -light.offsetTop];
    size = { width: light.offsetWidth, height: light.offsetHeight };
    round = getComputedStyle(light).borderTopLeftRadius;
    goals.left = place.left;
    goals.right = place.left + place.width + 2 * x;
    goals.top = place.top;
    goals.bottom = place.top + place.height + 2 * y;

    const onwards = goals.top + goals.left >= edges.top.value + edges.left.value;
    force.left = force.top = onwards ? behind : ahead;
    force.right = force.bottom = onwards ? ahead : behind;

    const still = motion.matches;
    if (still || shine.value < 0.04) {
      for (const side of sides) Object.assign(edges[side], spring(goals[side]));
      if (!still) edges.right.value = goals.left;
    }
    light.dataset.tone = next.dataset.channel ?? "";
    row = next;
    if (still) {
      shine.value = 1;
      render();
    } else {
      loop.start();
    }
  }

  box.addEventListener(
    "pointerover",
    ({ pointerType, target }) => {
      if (pointerType === "touch" || !(target instanceof Element)) return;
      const next = target.closest<HTMLElement>(rows);
      // Between two rows the light waits where it is.
      if (next && next !== row && box.contains(next)) lightUp(next);
    },
    { signal },
  );
  box.addEventListener(
    "pointerleave",
    () => {
      if (!row) return;
      row = undefined;
      if (motion.matches) {
        shine.value = 0;
        light.style.clipPath = light.style.opacity = "";
      } else {
        loop.start();
      }
    },
    { signal },
  );

  return () => {
    off.abort();
    loop.stop();
    light.style.clipPath = light.style.opacity = "";
  };
}
