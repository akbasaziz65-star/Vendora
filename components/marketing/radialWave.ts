import type { PointerEvent } from "react";
import { prefersReducedMotion } from "@/lib/motion";

type Point = { x: number; y: number };

const circle = (radius: number, { x, y }: Point) =>
  `circle(${radius.toFixed(1)}px at ${x.toFixed(1)}px ${y.toFixed(1)}px)`;

/** Distance to the farthest corner: the circle covers the box, not more. */
function reach(layer: HTMLElement, { x, y }: Point) {
  const { offsetWidth: width, offsetHeight: height } = layer;
  return Math.hypot(Math.max(x, width - x), Math.max(y, height - y)) + 1;
}

/** The circle as it is on screen right now, also in mid-animation. */
function current(layer: HTMLElement) {
  const match = /circle\(([\d.]+)px at ([-\d.]+)px ([-\d.]+)px\)/.exec(
    getComputedStyle(layer).clipPath,
  );
  if (!match || Number(match[1]) < 0.5) return undefined;
  return {
    radius: Number(match[1]),
    center: { x: Number(match[2]), y: Number(match[3]) },
  };
}

function play(
  layer: HTMLElement,
  from: string,
  to: string,
  rest: string,
  timing: KeyframeAnimationOptions,
) {
  for (const animation of layer.getAnimations()) animation.cancel();
  layer.style.clipPath = rest;
  if (prefersReducedMotion()) return;
  layer.animate({ clipPath: [from, to] }, { fill: "backwards", ...timing });
}

export function openWave(
  layer: HTMLElement,
  point: Point,
  { from = 0, delay = 0 } = {},
) {
  const radius = reach(layer, point);
  const now = current(layer);
  const end = circle(radius, point);
  play(layer, now ? circle(now.radius, now.center) : circle(from, point), end, end, {
    // Wider buttons take a little longer, so the front keeps its speed.
    duration: 340 + radius * 1.2,
    delay: now ? 0 : delay,
    easing: "cubic-bezier(.35, .1, .2, 1)",
  });
}

export function closeWave(
  layer: HTMLElement,
  point: Point,
  { to = 0, delay = 0 } = {},
) {
  const now = current(layer);
  if (!now) return;
  // A full circle covers the box from any center, so it may jump unseen to
  // the exit point and drain there.
  const full = now.radius >= reach(layer, now.center) - 1.5;
  const start = full ? circle(reach(layer, point), point) : circle(now.radius, now.center);
  play(layer, start, circle(to, point), circle(0, point), {
    duration: 460,
    delay: full ? delay : 0,
    easing: "cubic-bezier(.4, 0, .2, 1)",
  });
}

function pointIn(event: PointerEvent<HTMLElement>): Point {
  const box = event.currentTarget.getBoundingClientRect();
  return {
    x: Math.min(box.width, Math.max(0, event.clientX - box.left)),
    y: Math.min(box.height, Math.max(0, event.clientY - box.top)),
  };
}

const layersOf = (event: PointerEvent<HTMLElement>) =>
  event.currentTarget.querySelectorAll<HTMLElement>("[data-wave]");

/** Handlers for a button with WaveLayers inside. Touch keeps the plain look. */
export const waveHandlers = {
  onPointerEnter(event: PointerEvent<HTMLElement>) {
    if (event.pointerType === "touch") return;
    const point = pointIn(event);
    // The accent edge runs ahead of the inverted surface.
    layersOf(event).forEach((layer, i) => openWave(layer, point, { delay: i * 55 }));
  },
  onPointerLeave(event: PointerEvent<HTMLElement>) {
    const point = pointIn(event);
    layersOf(event).forEach((layer, i) =>
      closeWave(layer, point, { delay: (1 - i) * 55 }),
    );
  },
};
