import { createLoop, isSettled, spring, stepSpring, type Spring } from "@/lib/motion";
import { untilEntrance } from "./entrance";
import {
  flatness,
  halfPath,
  nearPhase,
  offsets,
  reach,
  roll,
  satellite,
  sparkScale,
  starShape,
} from "./orbitShape";
import { watchPointer } from "./pointer";
import { onSignal } from "./signals";
import { watchVisits } from "./visits";

const circle = 2 * Math.PI;
/** Part of the speed that is lost per second. It comes to rest on its own. */
const friction = 1.6;
/** Radians per second. The first one runs out after exactly one lap. */
const firstPush = circle * friction;
const push = 4.2;
const topSpeed = 7;

/**
 * Ref callback for AgentOrbit. A mouse that comes in gives the satellites a
 * push, turns the star by one point and tilts the path, which is worked out
 * anew as an ellipse, so no ball is ever squeezed. Pointing at a figure of the
 * card calls its satellite to the front. Nothing turns for good: without a new
 * push everything runs out and the frame loop sleeps.
 */
export function watchOrbit(svg: SVGSVGElement | null): (() => void) | undefined {
  const card = svg?.closest<HTMLElement>("[data-card]");
  const star = svg?.querySelector<SVGPathElement>("[data-star]");
  const spark = svg?.querySelector<SVGPathElement>("[data-spark]");
  if (!svg || !card || !star || !spark) return undefined;
  const scene = svg;
  const figures = Array.from(card.querySelectorAll<HTMLElement>("[data-figure]"));
  const planes = scene.querySelectorAll<SVGGElement>("[data-plane]");
  const halves = scene.querySelectorAll<SVGPathElement>("[data-half]");

  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const off = new AbortController();
  const { signal } = off;

  const phase = spring();
  /** Seconds until the satellites are there. Their first lap waits for them. */
  let wait = 0;
  /** Phase that the called satellite waits for. Without one they coast. */
  let wanted: number | undefined;
  let called: number | undefined;
  const swell = offsets.map(() => spring());
  const tiltX = spring();
  const tiltY = spring();
  let look = { x: 0, y: 0 };
  /** Degrees. A quarter turn later the star looks the same again. */
  const turn = spring();
  let notch = 0;
  const tall = spring(reach);
  const wide = spring(reach);
  const twinkle = spring();
  let over = false;

  function render() {
    const flat = flatness + 0.13 * tiltY.value;
    for (const plane of planes) {
      plane.setAttribute("transform", `rotate(${(roll + 11 * tiltX.value).toFixed(2)})`);
    }
    for (const half of halves) {
      half.setAttribute("d", halfPath(half.dataset.half === "front" ? "front" : "back", flat));
    }
    for (const moon of scene.querySelectorAll<SVGCircleElement>("[data-moon]")) {
      const index = Number(moon.dataset.moon);
      const side = moon.dataset.side === "front" ? "front" : "back";
      const place = satellite(index, side, phase.value, flat, swell[index].value);
      for (const [name, value] of Object.entries(place)) moon.setAttribute(name, String(value));
    }
    star!.setAttribute("d", starShape(tall.value, wide.value));
    star!.setAttribute("transform", `rotate(${turn.value.toFixed(2)})`);
    // The small star answers the other way round and with a short hop.
    spark!.setAttribute(
      "transform",
      `translate(${(2.6 * twinkle.value).toFixed(2)} ${(-2 * twinkle.value).toFixed(2)})` +
        ` rotate(${(-0.6 * turn.value).toFixed(2)})` +
        ` scale(${(sparkScale * (1 + 0.22 * twinkle.value)).toFixed(3)})`,
    );
  }

  /** Everything back to what the markup says. */
  function reset() {
    for (const state of [phase, turn, twinkle, tiltX, tiltY, ...swell]) Object.assign(state, spring());
    Object.assign(tall, spring(reach));
    Object.assign(wide, spring(reach));
    notch = 0;
    render();
  }

  const loop = createLoop((dt) => {
    if (motion.matches) {
      reset();
      return false;
    }
    if (wait > 0) {
      wait -= dt;
    } else if (wanted === undefined) {
      phase.velocity *= Math.exp(-dt * friction);
      phase.value += phase.velocity * dt;
      if (Math.abs(phase.velocity) < 0.03) phase.velocity = 0;
    } else {
      stepSpring(phase, wanted, 34, 0.74, dt);
    }
    const goals: [Spring, number, number, number][] = [
      [tiltX, look.x, 62, 0.4],
      [tiltY, look.y, 62, 0.4],
      [turn, notch, 74, 0.42],
      // The upright points lead, the others follow a moment later.
      [tall, over ? reach + 4 : reach, 190, 0.32],
      [wide, over ? reach + 2.4 : reach, 90, 0.34],
      [twinkle, over ? 1 : 0, 130, 0.3],
      ...swell.map((state, i): [Spring, number, number, number] => [state, i === called ? 1 : 0, 180, 0.42]),
    ];
    let busy = wanted === undefined ? phase.velocity !== 0 : !isSettled(phase, wanted, 0.004);
    for (const [state, goal, stiffness, ratio] of goals) {
      stepSpring(state, goal, stiffness, ratio, dt);
      if (!isSettled(state, goal, 0.006)) busy = true;
    }
    render();
    return busy;
  });

  function wake() {
    if (!motion.matches) loop.start();
  }

  function addSpeed(amount: number) {
    phase.velocity = Math.max(phase.velocity, Math.min(topSpeed, phase.velocity + amount));
    wake();
  }

  function call(asked: number | undefined) {
    // Without work of that kind there is no satellite that could come.
    const index = scene.querySelector(`[data-moon="${asked}"]`) ? asked : undefined;
    if (called === index) return;
    called = index;
    if (index === undefined) {
      wanted = undefined;
    } else {
      // Onwards to the next pass. Only a satellite that is just past it turns back.
      const way = (((nearPhase - offsets[index] - phase.value) % circle) + circle) % circle;
      wanted = phase.value + (way > circle - 0.9 ? way - circle : way);
    }
    wake();
  }

  const unwatch = watchPointer(card, (x, y, here) => {
    if (here && !over) {
      notch += 90;
      addSpeed(push);
    }
    over = here;
    look = { x, y };
    wake();
  });

  figures.forEach((figure, i) => {
    figure.addEventListener(
      "pointerenter",
      ({ pointerType }) => {
        if (pointerType !== "touch") call(i);
      },
      { signal },
    );
  });
  // Between two figures the last one keeps its satellite: no flicker.
  figures[0]?.parentElement?.addEventListener("pointerleave", () => call(undefined), { signal });

  const topics = [
    onSignal("listings", (on) => call(on ? 0 : undefined)),
    onSignal("answers", (on) => call(on ? 1 : undefined)),
  ];

  // The first visit belongs to the entrance, a later one is only a greeting.
  let met = false;
  const leaveScreen = watchVisits(scene, 0.6, (here) => {
    if (!here || motion.matches) return;
    if (met) {
      addSpeed(push / 2);
      return;
    }
    met = true;
    phase.velocity = firstPush;
    wait = untilEntrance(scene.querySelector("[data-moon]")?.parentElement);
    wake();
  });

  return () => {
    loop.stop();
    off.abort();
    unwatch();
    leaveScreen();
    topics.forEach((stop) => stop());
    reset();
  };
}
