/** Small toolkit for the few effects that CSS cannot express. No React state. */

export type Spring = { value: number; velocity: number };

/** Stiffness and damping, in the order that `stepSpring` takes them. */
export type SpringTuning = readonly [number, number];

export const spring = (value = 0): Spring => ({ value, velocity: 0 });

const slice = 1 / 240;

/** Fixed slices keep the motion equal on 60, 120 and 144Hz screens. */
export function stepSpring(
  state: Spring,
  target: number,
  stiffness: number,
  /** 1 stops without overshoot, lower values swing. */
  ratio: number,
  dt: number,
) {
  const damping = 2 * ratio * Math.sqrt(stiffness);
  for (let left = dt; left > 1e-6; left -= slice) {
    const h = Math.min(slice, left);
    state.velocity +=
      (stiffness * (target - state.value) - damping * state.velocity) * h;
    state.value += state.velocity * h;
  }
}

export function isSettled(state: Spring, target: number, tolerance: number) {
  return (
    Math.abs(state.value - target) < tolerance &&
    Math.abs(state.velocity) < tolerance * 20
  );
}

export function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** One frame loop that sleeps as soon as `step` returns false. */
export function createLoop(step: (dt: number) => boolean) {
  let frame = 0;
  let last = 0;

  function tick(now: number) {
    // A tab that comes back continues instead of jumping ahead.
    const dt = last ? Math.min(0.05, Math.max(0, (now - last) / 1000)) : 1 / 120;
    last = now;
    if (step(dt)) {
      frame = requestAnimationFrame(tick);
    } else {
      frame = 0;
      last = 0;
    }
  }

  return {
    start() {
      if (!frame) frame = requestAnimationFrame(tick);
    },
    stop() {
      cancelAnimationFrame(frame);
      frame = 0;
      last = 0;
    },
  };
}
