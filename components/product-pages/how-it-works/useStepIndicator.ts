import { useLayoutEffect, useRef } from "react";
import {
  createLoop,
  isSettled,
  prefersReducedMotion,
  spring,
  stepSpring,
} from "@/lib/motion";

/** The edge that runs ahead is stiffer than the one that is pulled along. */
const ahead = { stiffness: 330, ratio: 0.78 };
const behind = { stiffness: 175, ratio: 0.86 };

/**
 * The dark surface behind the selected step. Its two edges are separate
 * springs, so it stretches toward the next step and draws its tail in. A quick
 * second choice only gives the springs a new target.
 */
function createStepIndicator(list: HTMLElement) {
  const surface = list.querySelector<HTMLElement>("[data-indicator]");
  /** Distance of both edges from their place, in px. */
  const top = spring();
  const bottom = spring();
  let place = read();
  let down = true;

  // At rest the styles place the surface from the number of the step.
  if (surface) surface.style.transition = "none";

  function read() {
    const tab = list.querySelector<HTMLElement>('[role="tab"][aria-selected="true"]');
    const start = tab?.offsetTop ?? 0;
    return { top: start, bottom: start + (tab?.offsetHeight ?? 0) };
  }

  function draw() {
    if (!surface) return;
    const start = place.top + top.value;
    surface.style.transform = "none";
    surface.style.top = `${start.toFixed(2)}px`;
    surface.style.height = `${(place.bottom + bottom.value - start).toFixed(2)}px`;
  }

  function rest() {
    loop.stop();
    Object.assign(top, spring());
    Object.assign(bottom, spring());
    for (const name of ["transform", "top", "height"]) surface?.style.removeProperty(name);
  }

  const loop = createLoop((dt) => {
    const [first, second] = down ? [bottom, top] : [top, bottom];
    stepSpring(first, 0, ahead.stiffness, ahead.ratio, dt);
    stepSpring(second, 0, behind.stiffness, behind.ratio, dt);
    if (isSettled(top, 0, 0.2) && isSettled(bottom, 0, 0.2)) {
      rest();
      return false;
    }
    draw();
    return true;
  });

  function resize() {
    place = read();
    rest();
  }
  window.addEventListener("resize", resize);

  return {
    move() {
      const before = place;
      place = read();
      if (place.top === before.top || prefersReducedMotion()) return rest();
      top.value += before.top - place.top;
      bottom.value += before.bottom - place.bottom;
      down = top.value < 0;
      draw();
      loop.start();
    },
    destroy() {
      rest();
      window.removeEventListener("resize", resize);
      surface?.style.removeProperty("transition");
    },
  };
}

/** Put the returned ref on the list. Call it with the number of the step. */
export function useStepIndicator(current: number) {
  const list = useRef<HTMLDivElement>(null);
  const indicator = useRef<ReturnType<typeof createStepIndicator> | null>(null);

  useLayoutEffect(() => {
    if (!list.current) return;
    const created = createStepIndicator(list.current);
    indicator.current = created;
    return () => {
      indicator.current = null;
      created.destroy();
    };
  }, []);

  useLayoutEffect(() => {
    indicator.current?.move();
  }, [current]);

  return list;
}
