import type { SVGAttributes } from "react";

/* The drawing measures 96 by 64 units and everything is counted from its
   center. The path is a circle seen from above and a little to the side: an
   ellipse that is turned by `roll`. Its lower half lies in front of the star. */
const radius = 41;
/** How far the circle is opened towards the viewer, 0 (edge on) to 1. */
export const flatness = 0.36;
export const roll = -24;
/** Length of the four points of the star. */
export const reach = 17;
/** The small star is the same one, a good deal smaller. */
export const sparkScale = 0.48;

/** Places of listings, answers and alerts on the path, in radians. */
export const offsets = [0.5, 2.75, 4.25] as const;
const sizes = [4.4, 5, 3.6] as const;

/** Phase that brings a satellite close to the viewer, right next to the star. */
export const nearPhase = 1.15;

const fixed = (value: number) => Number(value.toFixed(2));

type Half = "back" | "front";

export function halfPath(half: Half, flat: number) {
  const tall = fixed(radius * flat);
  const [from, to] = half === "back" ? [-radius, radius] : [radius, -radius];
  return `M${from} 0A${radius} ${tall} 0 0 1 ${to} 0`;
}

/**
 * A satellite is a ball: its size changes with the distance and its shape does
 * not. It runs a little faster on the near side. The markup holds it twice,
 * behind and in front of the star, and only one of the two is visible.
 */
export function satellite(index: number, half: Half, phase = 0, flat = flatness, swell = 0) {
  const at = phase + offsets[index];
  const angle = at - 0.22 * Math.cos(at);
  const depth = Math.sin(angle);
  return {
    cx: fixed(radius * Math.cos(angle)),
    cy: fixed(radius * flat * depth),
    r: fixed(sizes[index] * (1 + 0.24 * depth) * (1 + 0.42 * swell)),
    opacity: fixed(0.8 + 0.2 * depth),
    visibility: depth >= 0 === (half === "front") ? "visible" : "hidden",
  } satisfies SVGAttributes<SVGCircleElement>;
}

/** Four points around a waist that never changes, so a longer star stays one. */
export function starShape(tall = reach, wide = reach) {
  const [t, w] = [fixed(tall), fixed(wide)];
  return (
    `M0 ${-t}C1.8 -5.1 5.1 -1.8 ${w} 0 5.1 1.8 1.8 5.1 0 ${t}` +
    ` -1.8 5.1 -5.1 1.8 ${-w} 0 -5.1 -1.8 -1.8 -5.1 0 ${-t}Z`
  );
}
