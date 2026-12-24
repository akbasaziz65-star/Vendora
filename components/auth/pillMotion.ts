import { clamp, smooth } from "@/components/marketing/geometry";
import { isSettled, spring, stepSpring, type SpringTuning } from "@/lib/motion";
import type { ScenePart } from "./authScene";

const front: SpringTuning = [430, 0.74];
const rear: SpringTuning = [230, 0.62];

/** Left and right inset from "inset(0px 47.5% 0px 0%)", as parts of the width. */
function insetsOf(pill: HTMLElement) {
  const sides = getComputedStyle(pill).clipPath.match(/-?[\d.]+/g)?.map(Number) ?? [];
  return { left: (sides[3] ?? 0) / 100, right: (sides[1] ?? 0) / 100 };
}

/**
 * The pill of the switch. Its front edge reaches the other option while the
 * finger is still on it. The rear edge follows the page change itself, so the
 * pill stays stretched over both options for as long as they really trade
 * places, and snaps together when the new page is there.
 */
export function createPill(shell: HTMLElement): ScenePart {
  const pill = shell.querySelector<HTMLElement>("[data-pill]")!;
  const left = spring();
  const right = spring();
  const height = spring(1);
  let live = false;

  return {
    measure() {},

    step({ at, goal }, dt) {
      if (!live) {
        // From where it is: under a pointer it already leans to the other side.
        const now = insetsOf(pill);
        Object.assign(left, spring(now.left));
        Object.assign(right, spring(1 - now.right));
        live = true;
      }
      const follow = smooth(((goal ? at : 1 - at) - 0.14) / 0.66) / 2;
      const toLeft = goal ? follow : 0;
      const toRight = goal ? 1 : 1 - follow;
      stepSpring(left, toLeft, ...(goal ? rear : front), dt);
      stepSpring(right, toRight, ...(goal ? front : rear), dt);
      // What it gains in length it loses in height.
      const stretch = clamp(2 * (right.value - left.value) - 1);
      stepSpring(height, 1 - 0.2 * stretch, 480, 0.5, dt);

      const edge = (50 * clamp(1 - height.value)).toFixed(2);
      pill.style.clipPath =
        `inset(${edge}% ${(100 * clamp(1 - right.value)).toFixed(2)}% ${edge}%` +
        ` ${(100 * clamp(left.value)).toFixed(2)}% round var(--radius-lg))`;
      return !(
        isSettled(left, toLeft, 0.001) &&
        isSettled(right, toRight, 0.001) &&
        isSettled(height, 1, 0.004)
      );
    },

    clear() {
      live = false;
      Object.assign(height, spring(1));
      pill.style.clipPath = "";
    },
  };
}
