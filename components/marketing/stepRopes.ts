import { isSettled, spring, stepSpring } from "@/lib/motion";
import { boxIn, clamp, smooth } from "./geometry";
import type { Warp } from "./stepHover";

/**
 * Where a rope is fastened, in units of the 320 by 176 drawings: at the side
 * when the cards stand in a row, on top when they are stacked. `depth` is how
 * far that part of the drawing follows the tilt of its card.
 */
const outlets = [
  { x: 288, y: 100, depth: 6 },
  { x: 225, y: 100, depth: 4 },
];
const inlets = [
  { x: 84.5, y: 100, top: { x: 147, y: 32 }, depth: 4 },
  { x: 64.5, y: 100, top: { x: 130.5, y: 24 }, depth: 4 },
];
const drawingWidth = 320;

/**
 * The thread through the three steps. A bead leaves one drawing, pulls the
 * rope behind it and plugs into the next one, where the slack drops and swings
 * until it hangs still. In a stack the bead falls from card to card.
 */
export function createStepRopes(
  root: HTMLElement,
  steps: readonly HTMLElement[],
  warp: Warp,
) {
  const drawings = steps.map((step) => step.querySelector<HTMLElement>("[data-art]") ?? step);
  const ropes = Array.from(root.querySelectorAll<SVGGElement>("[data-rope]"), (group) => ({
    group,
    line: group.querySelector("path"),
    bead: group.querySelector("ellipse"),
    ends: group.querySelectorAll("circle"),
    phase: "loose" as "loose" | "flying" | "tied",
    from: { x: 0, y: 0 },
    to: { x: 0, y: 0 },
    time: 0,
    last: { x: 0, y: 0 },
    /** Size of the bead in the direction of the flight. */
    stretch: spring(1),
    heading: 0,
    /** Distance of the middle from the straight line, in px. */
    sag: spring(),
    pin: spring(),
    plug: spring(),
    arrive: undefined as (() => void) | undefined,
  }));
  type Rope = (typeof ropes)[number];
  let row = true;
  let unit = 1;

  function measure() {
    row = steps[0].offsetTop === steps[1].offsetTop;
    unit = drawings[0].offsetWidth / drawingWidth;
    ropes.forEach((rope, i) => {
      const target = boxIn(root, drawings[i + 1]);
      const inlet = inlets[i];
      if (row) {
        const source = boxIn(root, drawings[i]);
        rope.from = { x: source.left + outlets[i].x * unit, y: source.top + outlets[i].y * unit };
        rope.to = { x: target.left + inlet.x * unit, y: target.top + inlet.y * unit };
      } else {
        // Straight down from the edge of the card, clear of its text.
        const card = boxIn(root, steps[i]);
        const x = target.left + inlet.top.x * unit;
        rope.from = { x, y: card.top + card.height };
        rope.to = { x, y: target.top + inlet.top.y * unit };
      }
    });
  }

  /** How it hangs at rest: down in a row, a little to one side in a stack. */
  const slack = (index: number) => (row ? 11 * unit : index % 2 ? 4 : -4);
  const flight = () => (row ? 0.56 : 0.4);

  function draw(rope: Rope, index: number) {
    const { from, to, line, bead, ends, sag, pin, plug, stretch } = rope;
    const a = warp(index, from, outlets[index].depth * unit);
    const b = warp(index + 1, to, inlets[index].depth * unit);
    let tip = b;
    if (rope.phase === "flying") {
      const t = clamp(rope.time / flight());
      const way = row ? smooth(t) : t * t;
      // Thrown in a row, dropped in a stack.
      const arc = Math.sin(Math.PI * way);
      tip = {
        x: a.x + (b.x - a.x) * way + (row ? 0 : arc * 3),
        y: a.y + (b.y - a.y) * way - (row ? arc * Math.min(26, (b.x - a.x) * 0.2) : 0),
      };
    }
    // The middle of the curve is half as far out as its control point.
    const x = (a.x + tip.x) / 2 + (row ? 0 : sag.value * 2);
    const y = (a.y + tip.y) / 2 + (row ? sag.value * 2 : 0);
    line?.setAttribute(
      "d",
      `M${a.x.toFixed(1)} ${a.y.toFixed(1)}Q${x.toFixed(1)} ${y.toFixed(1)} ${tip.x.toFixed(1)} ${tip.y.toFixed(1)}`,
    );
    [a, b].forEach((point, i) => {
      const size = Math.max(0, (i ? plug : pin).value);
      ends[i]?.setAttribute(
        "transform",
        `translate(${point.x.toFixed(1)} ${point.y.toFixed(1)}) scale(${size.toFixed(3)})`,
      );
    });
    // The bead ends up inside the plug.
    const left = clamp(1 - plug.value * 1.4);
    bead?.setAttribute(
      "transform",
      `translate(${tip.x.toFixed(1)} ${tip.y.toFixed(1)}) rotate(${rope.heading.toFixed(1)}) ` +
        `scale(${(stretch.value * left).toFixed(3)} ${(left / Math.sqrt(stretch.value)).toFixed(3)})`,
    );
    return tip;
  }

  function show(rope: Rope, phase: Rope["phase"]) {
    rope.phase = phase;
    rope.group.style.visibility = phase === "loose" ? "" : "visible";
  }

  return {
    measure,

    /** Sends the bead of a rope on its way, once. */
    send(index: number, arrive: () => void) {
      const rope = ropes[index];
      if (!rope) return arrive();
      if (rope.phase !== "loose") return;
      Object.assign(rope, { time: 0, last: rope.from, heading: row ? 0 : 90, arrive });
      for (const state of [rope.sag, rope.pin, rope.plug]) Object.assign(state, spring());
      Object.assign(rope.stretch, spring(1));
      show(rope, "flying");
    },

    /** Final state without a flight. */
    tie() {
      ropes.forEach((rope, i) => {
        rope.arrive = undefined;
        Object.assign(rope.sag, spring(slack(i)));
        Object.assign(rope.pin, spring(1));
        Object.assign(rope.plug, spring(1));
        show(rope, "tied");
        draw(rope, i);
      });
    },

    reset() {
      for (const rope of ropes) {
        rope.arrive = undefined;
        show(rope, "loose");
      }
    },

    /** The ropes of a card that is picked up swing a little. */
    pluck(card: number) {
      for (const rope of [ropes[card - 1], ropes[card]]) {
        if (rope?.phase === "tied") rope.sag.velocity += row ? 70 : 34;
      }
    },

    redraw() {
      ropes.forEach((rope, i) => {
        if (rope.phase !== "tied") return;
        Object.assign(rope.sag, spring(slack(i)));
        draw(rope, i);
      });
    },

    /** One frame. False when nothing swings any more. */
    step(dt: number) {
      let busy = false;
      ropes.forEach((rope, i) => {
        if (rope.phase === "loose") return;
        const { sag, pin, plug, stretch } = rope;
        const flying = rope.phase === "flying";
        if (flying) {
          rope.time += dt;
          busy = true;
        }
        const length = Math.hypot(rope.last.x - rope.from.x, rope.last.y - rope.from.y);
        const hang = flying ? (row ? length * 0.12 : 0) : slack(i);
        stepSpring(sag, hang, 150, flying ? 0.5 : 0.2, dt);
        stepSpring(pin, 1, 380, 0.5, dt);
        stepSpring(plug, flying ? 0 : 1, 420, 0.42, dt);

        const tip = draw(rope, i);
        if (!flying) {
          if (!isSettled(sag, hang, 0.06) || !isSettled(plug, 1, 0.01)) busy = true;
          return;
        }
        const dx = tip.x - rope.last.x;
        const dy = tip.y - rope.last.y;
        const speed = Math.hypot(dx, dy) / Math.max(dt, 0.001);
        if (speed > 20) rope.heading = (Math.atan2(dy, dx) * 180) / Math.PI;
        stepSpring(stretch, 1 + Math.min(0.9, speed / 520), 300, 0.8, dt);
        rope.last = tip;
        if (rope.time < flight()) return;
        // Plugged in: the slack that flew behind drops.
        show(rope, "tied");
        sag.velocity += row ? 150 : (i % 2 ? 1 : -1) * 110;
        Object.assign(stretch, spring(1));
        const { arrive } = rope;
        rope.arrive = undefined;
        arrive?.();
      });
      return busy;
    },
  };
}
