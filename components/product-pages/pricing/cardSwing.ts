import { clamp } from "@/components/marketing/geometry";
import {
  createLoop,
  isSettled,
  prefersReducedMotion,
  spring,
  stepSpring,
} from "@/lib/motion";

/** Degrees per second that one push adds, and the most they add up to. */
const push = 26;
const most = 40;

/**
 * A plan card hangs a little loose. The pointer pushes it where it comes in
 * and while it moves; left alone the card swings back and lies flat, so its
 * text is sharp again as soon as someone reads it. It does not rise and the
 * cursor stays as it is, because the card itself is not a button.
 */
export function createCardSwing(card: HTMLElement) {
  /** Turn around the horizontal and the vertical axis, in degrees. */
  const nod = spring();
  const sway = spring();
  let box: DOMRect | undefined;
  let last = { x: 0, y: 0, time: 0 };

  function rest() {
    loop.stop();
    Object.assign(nod, spring());
    Object.assign(sway, spring());
    for (const name of ["rotate", "--nod", "--sway"]) card.style.removeProperty(name);
  }

  const loop = createLoop((dt) => {
    stepSpring(nod, 0, 95, 0.3, dt);
    stepSpring(sway, 0, 95, 0.3, dt);
    if (isSettled(nod, 0, 0.02) && isSettled(sway, 0, 0.02)) {
      rest();
      return false;
    }
    const angle = Math.hypot(nod.value, sway.value);
    card.style.rotate = `${nod.value.toFixed(4)} ${sway.value.toFixed(4)} 0 ${angle.toFixed(3)}deg`;
    // Price and mark lie a little above the card, see Pricing.module.css.
    card.style.setProperty("--nod", nod.value.toFixed(3));
    card.style.setProperty("--sway", sway.value.toFixed(3));
    return true;
  });

  /** The side that is touched goes back. */
  function touch(event: PointerEvent, force: number) {
    if (!box) return;
    const across = clamp(((event.clientX - box.left) / box.width) * 2 - 1, -1, 1);
    const down = clamp(((event.clientY - box.top) / box.height) * 2 - 1, -1, 1);
    sway.velocity = clamp(sway.velocity + across * force, -most, most);
    nod.velocity = clamp(nod.velocity - down * force, -most, most);
    last = { x: event.clientX, y: event.clientY, time: event.timeStamp };
    loop.start();
  }

  function enter(event: PointerEvent) {
    if (event.pointerType !== "mouse" || prefersReducedMotion()) return;
    box = card.getBoundingClientRect();
    touch(event, push);
  }

  function move(event: PointerEvent) {
    const time = event.timeStamp - last.time;
    if (!box || time < 12) return;
    const way = Math.hypot(event.clientX - last.x, event.clientY - last.y);
    // A quick stroke counts as much as half a push, a slow one hardly at all.
    touch(event, push * 0.5 * Math.min(1, way / time / 2));
  }

  function leave() {
    box = undefined;
  }

  card.addEventListener("pointerenter", enter);
  card.addEventListener("pointermove", move);
  card.addEventListener("pointerleave", leave);

  return {
    destroy() {
      rest();
      card.removeEventListener("pointerenter", enter);
      card.removeEventListener("pointermove", move);
      card.removeEventListener("pointerleave", leave);
    },
  };
}
