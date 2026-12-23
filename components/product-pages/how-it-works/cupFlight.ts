import { clamp, type Point } from "@/components/marketing/geometry";
import { createGlide } from "@/components/marketing/glide";
import { createLoop, isSettled, spring, stepSpring } from "@/lib/motion";
import type { StepId } from "./stepLinks";

/** Seconds from the photo to the draft. */
const journey = 1;

/**
 * Points of the drawing as shares of its width: the foot, on which the cup
 * stands and turns, and the middle of its shadow.
 */
const foot = { x: 73 / 160, y: 122 / 160 };
const shade = { x: 76 / 160, y: 124 / 160 };

/** Where the cup stands and how wide it is, in px inside the stage. */
type End = Point & { width: number };

const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/**
 * Flies the sample product between the photo of step 2 and the draft of step 3.
 *
 * There is one position between both places, from 0 to 1, and one curve. A new
 * choice only changes where the position is heading, with the speed that it
 * has. So the cup turns around in the air and flies back the way it came; it
 * can neither jump nor appear twice. Both real drawings are hidden while the
 * copy is on its way and take over at exactly the same spot.
 */
export function createCupFlight(root: HTMLElement) {
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const find = <T extends Element = HTMLElement>(selector: string) =>
    root.querySelector<T>(selector);
  const copy = find("[data-flight]");
  const cup = find<SVGSVGElement>("[data-flight] svg");
  const steam = find<SVGPathElement>("[data-flight] [data-steam]");
  const shadow = find("[data-flight-shadow]");
  const seat = find("[data-seat]");
  const photo = find<SVGSVGElement>('[data-scene="photo"] [data-cup]');
  const draft = find<SVGSVGElement>('[data-scene="review"] [data-cup]');

  /** 0 is the photo, 1 is the draft. */
  const way = createGlide();
  /** It fades out in the air when the reader goes to a step without a cup. */
  const presence = createGlide(1);
  /** Lean, nod and the give of the material when it starts and lands. */
  const roll = spring();
  const nod = spring();
  const squash = spring();

  let from: End = { x: 0, y: 0, width: 1 };
  let to = from;
  let base = 160;
  let step: StepId | undefined;
  let flying = false;
  let last: Point | undefined;

  function measure() {
    const frame = root.getBoundingClientRect();
    const read = (drawing: Element): End => {
      const { left, top, width } = drawing.getBoundingClientRect();
      return {
        x: left - frame.left + foot.x * width,
        y: top - frame.top + foot.y * width,
        width,
      };
    };
    if (photo && draft && copy) {
      from = read(photo);
      to = read(draft);
      base = copy.offsetWidth;
    }
    return from.width > 1 && to.width > 1 && base > 1;
  }

  /** Everything that follows from the position alone. */
  function at(t: number) {
    const dx = to.x - from.x;
    const dy = to.y - from.y;
    const lift = clamp(Math.hypot(dx, dy) * 0.8, 64, 150);
    // Up and a little backwards first, then down into the place from above.
    const points = [
      from,
      { x: from.x - dx * 0.24, y: from.y - lift },
      { x: to.x - dx * 0.06, y: to.y - lift * 0.85 },
      to,
    ];
    const s = 1 - t;
    const weights = [s * s * s, 3 * s * s * t, 3 * s * t * t, t * t * t];
    const along = (axis: "x" | "y") =>
      points.reduce((sum, point, i) => sum + point[axis] * weights[i], 0);
    const ground = { x: mix(from.x, to.x, t), y: mix(from.y, to.y, t) };
    const place = { x: along("x"), y: along("y") };
    return {
      place,
      ground,
      height: clamp((ground.y - place.y) / (lift * 0.72)),
      // Equal shares of time shrink it by equal factors, as distance does. On
      // the way it comes closer to the reader.
      width: from.width ** s * to.width ** t * (1 + 0.13 * Math.sin(Math.PI * t)),
    };
  }

  function draw() {
    if (!copy || !cup || !shadow) return;
    const { place, ground, height, width } = at(way.value);
    const scale = width / base;
    const q = squash.value;

    copy.style.transform =
      `translate(${(place.x - foot.x * width).toFixed(2)}px, ${(place.y - foot.y * width).toFixed(2)}px) ` +
      `scale(${scale.toFixed(4)})`;
    copy.style.opacity = presence.value.toFixed(3);
    cup.style.transform =
      `perspective(560px) rotateX(${nod.value.toFixed(2)}deg) rotateY(${(roll.value * -1.25).toFixed(2)}deg) ` +
      `rotate(${roll.value.toFixed(2)}deg) scale(${(1 + q * 0.6).toFixed(4)}, ${(1 - q).toFixed(4)})`;
    // The steam is light and stays behind.
    if (steam) {
      steam.style.transform =
        `skewX(${(roll.value * 1.7).toFixed(2)}deg) scaleY(${(1 + Math.abs(roll.value) * 0.022).toFixed(3)})`;
    }

    // The shadow never leaves the ground: wider and paler from above.
    const left = ground.x + (shade.x - foot.x) * width;
    const top = ground.y + (shade.y - foot.y) * width;
    shadow.style.transform =
      `translate(${left.toFixed(2)}px, ${top.toFixed(2)}px) ` +
      `scale(${(scale * (1 + 0.45 * height)).toFixed(4)})`;
    shadow.style.opacity = (presence.value * (1 - 0.72 * height)).toFixed(3);

    // The box under the small cup gives way with it.
    if (seat) {
      seat.style.scale =
        way.value > 0.96 ? `${(1 + q * 0.5).toFixed(4)} ${(1 - q * 0.5).toFixed(4)}` : "";
    }
  }

  const loop = createLoop((dt) => {
    const inTheAir = !way.resting;
    way.step(dt);
    presence.step(dt);

    const { place } = at(way.value);
    const speed =
      last && dt > 0
        ? { x: (place.x - last.x) / dt, y: (place.y - last.y) / dt }
        : { x: 0, y: 0 };
    last = place;

    // The upper edge lags behind the foot and swings through when it stops.
    stepSpring(roll, clamp(speed.x * -0.055, -17, 17), 130, 0.46, dt);
    stepSpring(nod, clamp(speed.y * 0.035, -15, 15), 130, 0.55, dt);
    // A light touch on landing. The large cup is heavier and gives way less.
    if (inTheAir && way.resting) squash.velocity += way.value > 0.5 ? 2.5 : 1.35;
    stepSpring(squash, 0, 430, 0.3, dt);
    draw();

    const settled =
      way.resting &&
      isSettled(roll, 0, 0.12) &&
      isSettled(nod, 0, 0.12) &&
      isSettled(squash, 0, 0.0015);
    if (presence.resting && (presence.value === 0 || settled)) {
      stop();
      return false;
    }
    return true;
  });

  /** Hands over to the real drawing. */
  function stop() {
    flying = false;
    loop.stop();
    delete root.dataset.transfer;
    for (const element of [copy, cup, steam, shadow]) {
      element?.style.removeProperty("transform");
      element?.style.removeProperty("opacity");
    }
    seat?.style.removeProperty("scale");
  }

  function takeOff(start: number) {
    if (!measure()) return false;
    way.set(start);
    presence.set(1);
    for (const state of [roll, nod, squash]) Object.assign(state, spring());
    // It crouches before it leaves.
    squash.velocity = 1.9;
    last = undefined;
    flying = true;
    root.dataset.transfer = "";
    return true;
  }

  // The places move with the layout, also in the middle of a flight.
  const sizes = new ResizeObserver(() => {
    if (flying) measure();
  });
  sizes.observe(root);

  function change() {
    if (motion.matches && flying) stop();
  }
  motion.addEventListener("change", change);

  return {
    /** Tells the flight which step is shown now. The first call only informs. */
    select(next: StepId | undefined) {
      const previous = step;
      step = next;
      if (next === previous) return;
      if (next !== "photo") delete root.dataset.returnPhoto;
      if (previous === undefined || motion.matches) {
        if (flying) stop();
        return;
      }

      if (next !== "photo" && next !== "review") {
        // No cup there. One in the air carries on and dissolves.
        if (flying) presence.go(0, 0.26);
        return;
      }
      const target = next === "review" ? 1 : 0;
      if (!flying) {
        // Coming from the stores the cup simply arrives with its preview.
        if (previous === "store" || !takeOff(1 - target)) return;
      }
      if (presence.value < 1) presence.go(1, 0.18);
      way.go(target, journey * (0.45 + 0.55 * Math.sqrt(Math.abs(target - way.value))));
      // The cup comes back in color, so the photo is not scanned again.
      if (next === "photo") root.dataset.returnPhoto = "";
      draw();
      loop.start();
    },
    destroy() {
      stop();
      sizes.disconnect();
      motion.removeEventListener("change", change);
    },
  };
}

export type CupFlight = ReturnType<typeof createCupFlight>;
