import { createLoop, isSettled, spring, stepSpring } from "@/lib/motion";

/** Width of the wave in relation to the font size. */
const spreadEm = 0.62;
const liftEm = 0.17;
/** Degrees at full speed. */
const turn = 5;

/**
 * Lifts the `data-letter` spans around the pointer like a hand under a cloth.
 * Every letter is a spring of its own, so the wave lags a little, runs on and
 * comes to rest. Letters lean in the direction of the movement and make room
 * for the highest one. `data-underline` gives way as one piece.
 *
 * Positions are read once when the pointer comes in.
 */
export function attachLetterWave(word: HTMLElement | null) {
  if (!word) return;
  const root = word;
  const letters = Array.from(root.querySelectorAll<HTMLElement>("[data-letter]"), (element) => ({
    element,
    center: 0,
    lift: spring(),
  }));
  const underline = root.querySelector<SVGElement>("[data-underline]");
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const lean = spring();
  const press = spring();
  let size = 0;
  let left = 0;
  let pointer: number | undefined;
  let last = { x: 0, time: 0 };
  let speed = 0;

  function clear() {
    for (const { element } of letters) element.style.removeProperty("transform");
    underline?.style.removeProperty("transform");
  }

  const loop = createLoop((dt) => {
    const sigma = size * spreadEm;
    let moving = false;
    // The direction fades as soon as the pointer stands still.
    speed *= Math.exp(-dt * 9);
    stepSpring(lean, Math.max(-1, Math.min(1, speed / 900)), 170, 0.6, dt);
    if (!isSettled(lean, 0, 0.004)) moving = true;

    let highest = 0;
    for (const letter of letters) {
      const distance = pointer === undefined ? 0 : (letter.center - pointer) / sigma;
      const target = pointer === undefined ? 0 : Math.exp(-distance * distance);
      stepSpring(letter.lift, target, 260, 0.46, dt);
      if (!isSettled(letter.lift, target, 0.002)) moving = true;
      const lift = letter.lift.value;
      highest = Math.max(highest, lift);
      // Neighbours step aside, most of all halfway up the slope.
      const aside = distance * target * size * 0.03;
      letter.element.style.transform =
        `translate(${aside.toFixed(2)}px, ${(-lift * size * liftEm).toFixed(2)}px) ` +
        `rotate(${(lean.value * lift * turn).toFixed(2)}deg)`;
    }
    stepSpring(press, highest, 150, 0.5, dt);
    if (!isSettled(press, highest, 0.004)) moving = true;
    if (underline) {
      underline.style.transform =
        `translateY(${(press.value * size * 0.035).toFixed(2)}px) ` +
        `skewX(${(lean.value * -6).toFixed(2)}deg) scaleY(${(1 - press.value * 0.14).toFixed(3)})`;
    }
    if (!moving && pointer === undefined) clear();
    return moving;
  });

  function enter(event: PointerEvent) {
    if (event.pointerType === "touch" || motion.matches) return;
    left = root.getBoundingClientRect().left;
    size = parseFloat(getComputedStyle(root).fontSize);
    for (const letter of letters) {
      letter.center = letter.element.offsetLeft + letter.element.offsetWidth / 2;
    }
    last = { x: event.clientX, time: event.timeStamp };
    pointer = event.clientX - left;
    loop.start();
  }

  function move(event: PointerEvent) {
    if (pointer === undefined) return;
    const elapsed = (event.timeStamp - last.time) / 1000;
    if (elapsed > 0.004) {
      speed += ((event.clientX - last.x) / elapsed - speed) * 0.35;
      last = { x: event.clientX, time: event.timeStamp };
    }
    pointer = event.clientX - left;
    loop.start();
  }

  function leave() {
    pointer = undefined;
    loop.start();
  }

  function stop() {
    loop.stop();
    pointer = undefined;
    speed = 0;
    for (const state of [lean, press, ...letters.map(({ lift }) => lift)]) {
      state.value = 0;
      state.velocity = 0;
    }
    clear();
  }

  root.addEventListener("pointerenter", enter);
  root.addEventListener("pointermove", move);
  root.addEventListener("pointerleave", leave);
  root.addEventListener("pointercancel", leave);
  motion.addEventListener("change", stop);
  return () => {
    stop();
    root.removeEventListener("pointerenter", enter);
    root.removeEventListener("pointermove", move);
    root.removeEventListener("pointerleave", leave);
    root.removeEventListener("pointercancel", leave);
    motion.removeEventListener("change", stop);
  };
}
