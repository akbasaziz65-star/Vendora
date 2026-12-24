import { createLoop, isSettled, spring, stepSpring, type SpringTuning } from "@/lib/motion";

/**
 * A handful of springs that write themselves into custom properties of a node:
 * `fan` becomes `--fan`. A new goal bends the movement that is under way, with
 * the speed it has. The frame loop sleeps as soon as everything rests, and a
 * value that rests at 0 leaves nothing behind, so the styles fall back to their
 * own default. With reduced motion everything is 0, whatever it is told.
 */
export function createPose<Name extends string>(
  node: HTMLElement | SVGElement,
  /** Stiffness and damping of every value. */
  tunings: Record<Name, SpringTuning>,
) {
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const parts = (Object.keys(tunings) as Name[]).map((name) => ({
    name,
    state: spring(),
    goal: 0,
    awake: false,
  }));

  const loop = createLoop((dt) => {
    const still = motion.matches;
    let busy = false;
    for (const part of parts) {
      if (!part.awake) continue;
      const { name, state } = part;
      const goal = still ? 0 : part.goal;
      const [stiffness, ratio] = tunings[name];
      stepSpring(state, goal, stiffness, ratio, dt);
      if (still || isSettled(state, goal, 0.002)) {
        state.value = goal;
        state.velocity = 0;
        part.awake = false;
      } else {
        busy = true;
      }
      if (state.value) node.style.setProperty(`--${name}`, state.value.toFixed(3));
      else node.style.removeProperty(`--${name}`);
    }
    return busy;
  });

  return {
    to(goals: Partial<Record<Name, number>>) {
      for (const part of parts) {
        const goal = goals[part.name];
        if (goal === undefined) continue;
        part.goal = goal;
        part.awake = true;
      }
      loop.start();
    },
    destroy() {
      loop.stop();
      for (const { name } of parts) node.style.removeProperty(`--${name}`);
    },
  };
}
