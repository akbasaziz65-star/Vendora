import { clamp } from "@/components/marketing/geometry";
import { isSettled, spring, stepSpring, type SpringTuning } from "@/lib/motion";
import { sheetPath, sidePath } from "./sheetShape";
import type { Sheet } from "./sheetShape";

/** Stiffness and damping ratio. The front edge answers at once, the rear one is
 *  pulled along, and the middle of both keeps swinging a little. */
const front: SpringTuning = [420, 0.78];
const rear: SpringTuning = [150, 0.56];
const middle: SpringTuning = [170, 0.42];

/** What the sheet does at top speed, in px. */
export type Give = {
  /** The front edge runs ahead, the rear edge stays behind. */
  front: number;
  rear: number;
  /** Both edges bulge the way they go. */
  bow: number;
  /** Height that is lost above and below. */
  squeeze: number;
  /** Corners at rest, what the front ones gain and the rear ones lose. */
  radius: number;
  round: number;
  sharpen: number;
};

/**
 * A surface that behaves like a stretched sheet. Everything follows from its
 * speed, so it is an exact rectangle at rest and never needs a timeline.
 * `art` is the markup of SheetArt.
 */
export function createElasticSheet(art: SVGSVGElement, give: Give) {
  const shapes = art.querySelectorAll("[data-sheet]");
  const back = art.querySelector("[data-back]");
  const rim = art.querySelector("[data-rim]");
  const left = spring();
  const right = spring();
  const bow = spring();
  const squeeze = spring();
  const swing = spring();
  const lift = spring();
  const all = [left, right, bow, squeeze, swing, lift];
  let toLeft = true;

  const corner = (ahead: number) =>
    give.radius + ahead * (ahead > 0 ? give.round : give.sharpen);

  return {
    /** The speed with a soft delay, below 0 to the left. */
    swing,
    /** How far the sheet is off the page, 0 to 1. */
    lift,

    /** `flow` is the speed from -1 (to the left) to 1. */
    step(flow: number, dt: number) {
      const speed = Math.min(1, Math.abs(flow));
      if (speed > 0.001) toLeft = flow < 0;
      stepSpring(left, -speed * (toLeft ? give.front : give.rear), ...(toLeft ? front : rear), dt);
      stepSpring(right, speed * (toLeft ? give.rear : give.front), ...(toLeft ? rear : front), dt);
      stepSpring(bow, flow * give.bow, ...middle, dt);
      stepSpring(squeeze, speed * give.squeeze, 240, 0.6, dt);
      stepSpring(swing, flow, 150, 0.68, dt);
      stepSpring(lift, speed, 120, 0.95, dt);
      return !(
        [left, right, bow, squeeze].every((part) => isSettled(part, 0, 0.12)) &&
        isSettled(swing, 0, 0.003) &&
        isSettled(lift, 0, 0.003)
      );
    },

    /** The stop. The rear edge runs on and presses the sheet together. */
    dock(flow: number) {
      (flow < 0 ? right : left).velocity += flow * 180;
      bow.velocity += flow * 140;
    },

    /** A plain rectangle again, now. */
    flatten() {
      for (const part of all) Object.assign(part, spring());
    },

    /** Draws it with its resting box at `x`, 0. */
    draw(x: number, width: number, height: number) {
      const sway = swing.value;
      const sheet: Sheet = {
        left: x + left.value,
        right: x + width + right.value,
        top: squeeze.value,
        bottom: height - squeeze.value,
        leftRadius: corner(-sway),
        rightRadius: corner(sway),
        bow: bow.value,
      };
      const outline = sheetPath(sheet);
      for (const shape of shapes) shape.setAttribute("d", outline);
      // The side of the slab that shows when its front edge comes up.
      back?.setAttribute("transform", `translate(${(-7 * sway).toFixed(2)} 0)`);

      // A line of light that grows out of the middle of the front edge.
      const size = 0.9 * clamp(Math.abs(sway));
      rim?.setAttribute("d", sidePath(sheet, sway < 0 ? "left" : "right"));
      rim?.setAttribute("stroke-dasharray", `${size.toFixed(3)} 1`);
      rim?.setAttribute("stroke-dashoffset", ((size - 1) / 2).toFixed(3));
    },
  };
}
