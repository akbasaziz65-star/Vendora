import { clamp } from "@/components/marketing/geometry";
import { createLoop, isSettled, spring, stepSpring } from "@/lib/motion";

/** Inside of the ring of letters, seen from the middle of the star. */
const wall = 30;

/**
 * The star of the seal is loose. On the way it rolls once around, is thrown
 * against the letters when the panel speeds up or slows down, and swings out
 * long after everything else has come to rest. A hit turns the ring a little.
 * That is why it runs on its own.
 */
export function createSeal(seal: HTMLElement) {
  const star = seal.querySelector<SVGElement>("svg > path")!;
  const ring = seal.querySelector<SVGElement>("svg > g")!;
  const roll = spring();
  const jolt = spring();
  let place = 0;
  let force = 0;

  function clear() {
    Object.assign(roll, spring());
    Object.assign(jolt, spring());
    star.style.transform = ring.style.transform = "";
  }

  const loop = createLoop((dt) => {
    stepSpring(roll, 11 * force, 34, 0.36, dt);
    if (Math.abs(roll.value) > wall) {
      const side = Math.sign(roll.value);
      roll.value = side * wall;
      if (roll.velocity * side > 0) {
        jolt.velocity += 0.4 * roll.velocity;
        roll.velocity *= -0.5;
      }
    }
    stepSpring(jolt, 0, 150, 0.32, dt);
    const rests = !force && isSettled(roll, 0, 0.08) && isSettled(jolt, 0, 0.08);
    if (rests || !seal.isConnected) {
      clear();
      return false;
    }

    // Like a marble in a bowl: it climbs a little toward both sides.
    const x = roll.value;
    star.style.transform =
      `translate(${x.toFixed(2)}px, ${((-x * x) / 120).toFixed(2)}px)` +
      ` rotate(${(2.2 * x - 360 * place).toFixed(1)}deg)`;
    ring.style.transform = `rotate(${jolt.value.toFixed(2)}deg)`;
    return true;
  });

  return {
    /** Place of the panel between the pages, and what its speed gains. */
    carry(at: number, push: number) {
      place = at;
      force = clamp(push, -4, 4);
      loop.start();
    },
    /** The panel stands still. The star swings out by itself. */
    release() {
      place = Math.round(place);
      force = 0;
    },
  };
}
