import {
  createLoop,
  isSettled,
  prefersReducedMotion,
  spring,
  stepSpring,
  type SpringTuning,
} from "@/lib/motion";

/** Stiffness and damping ratio: the front edge pulls the rear one along. */
const front: SpringTuning = [430, 0.74];
const rear: SpringTuning = [210, 0.86];
const pinch = 0.74; /* height lost at full speed */
const fullSpeed = 620; /* px per second */

/**
 * The inverting pill of the desktop menu. It covers the whole menu and only
 * its clip moves, so the round ends never turn into ellipses. Both edges and
 * the height are springs: a new target in mid-flight keeps position and speed.
 */
export function createLiquidLens(lens: HTMLElement) {
  const left = spring();
  const right = spring();
  const height = spring();
  const box = { width: 0, height: 0 };
  const target = { left: 0, right: 0, top: 0, height: 0 };
  let open = false;
  let shown = false;
  let toRight = true;

  function draw() {
    const visible = target.height * Math.max(0, height.value);
    const top = target.top + (target.height - visible) / 2;
    const sides = [
      top,
      box.width - right.value,
      box.height - top - visible,
      left.value,
    ].map((side) => `${Math.max(0, side).toFixed(2)}px`);
    lens.style.clipPath = `inset(${sides.join(" ")} round 999px)`;
  }

  function hide() {
    shown = false;
    lens.style.visibility = "";
    lens.style.clipPath = "";
  }

  const loop = createLoop((dt) => {
    if (open) {
      stepSpring(left, target.left, ...(toRight ? rear : front), dt);
      stepSpring(right, target.right, ...(toRight ? front : rear), dt);
      const speed = Math.abs(left.velocity + right.velocity) / 2;
      const squeeze = pinch * Math.min(1, speed / fullSpeed);
      stepSpring(height, 1 - squeeze, 620, 0.52, dt);
      if (
        isSettled(left, target.left, 0.1) &&
        isSettled(right, target.right, 0.1) &&
        isSettled(height, 1, 0.004)
      ) {
        Object.assign(left, spring(target.left));
        Object.assign(right, spring(target.right));
        Object.assign(height, spring(1));
        draw();
        return false;
      }
    } else {
      const middle = (target.left + target.right) / 2;
      stepSpring(left, middle, 420, 1, dt);
      stepSpring(right, middle, 420, 1, dt);
      stepSpring(height, 0, 520, 1, dt);
      if (height.value < 0.02 || right.value - left.value < 1) {
        hide();
        return false;
      }
    }
    draw();
    return true;
  });

  return {
    /** Moves to `link`; the first drop appears where the pointer came in. */
    cover(link: HTMLElement, pointerX: number) {
      const nav = lens.getBoundingClientRect();
      const to = link.getBoundingClientRect();
      box.width = nav.width;
      box.height = nav.height;
      target.left = to.left - nav.left;
      target.right = to.right - nav.left;
      target.top = to.top - nav.top;
      target.height = to.height;

      if (!shown) {
        const x = Math.min(
          target.right - 8,
          Math.max(target.left + 8, pointerX - nav.left),
        );
        Object.assign(left, spring(x - 4));
        Object.assign(right, spring(x + 4));
        Object.assign(height, spring(0.2));
        shown = true;
      }
      open = true;
      toRight = target.left + target.right > left.value + right.value;
      lens.style.visibility = "visible";

      if (prefersReducedMotion()) {
        loop.stop();
        Object.assign(left, spring(target.left));
        Object.assign(right, spring(target.right));
        Object.assign(height, spring(1));
        draw();
      } else {
        loop.start();
      }
    },
    release() {
      if (!shown) return;
      open = false;
      // Close around the place it has reached, not around its old target.
      const middle = (left.value + right.value) / 2;
      target.left = middle;
      target.right = middle;
      if (prefersReducedMotion()) {
        loop.stop();
        hide();
      } else {
        loop.start();
      }
    },
    /** Gone at once. The next link starts with a new drop. */
    clear() {
      loop.stop();
      open = false;
      hide();
    },
    destroy() {
      loop.stop();
      hide();
    },
  };
}
