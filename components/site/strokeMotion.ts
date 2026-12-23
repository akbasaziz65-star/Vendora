import { createLoop, isSettled, spring, stepSpring } from "@/lib/motion";
import { createCapsule } from "./capsule";

export type StrokeLook = {
  /** Resting width in px. */
  width: number;
  /** Extra width of the tip at full speed. */
  bulge: number;
  /** Seconds for a whole round, out and back. */
  draw: number;
  erase: number;
  /** Push that the closed line gets, in px per second. */
  pulse: number;
};

/** Center of the line, measured from the outer edge of the button. */
const inset = 1;
/** Rounds per second at which the tip shows its full energy. */
const fullSpeed = 2.4;
/** Lengths of the stacked tip pieces: together they look like one taper. */
const taper = [30, 16, 6];
const halo = [{ length: 12, extra: 9, opacity: 0.14 }, { length: 7, extra: 4.5, opacity: 0.26 }];
/** The arrow winds up while the tip is this close, in px. */
const windUp = 44;

const clamp = (value: number) => Math.min(1, Math.max(0, value));

/**
 * Draws the outline of a header link from the place where the pointer comes
 * in, and drains it toward the place where it leaves.
 *
 * `drawn` runs from 0 to 1 along a fifth degree curve that starts with the
 * position and speed of the moment. A change of mind therefore bends the
 * movement instead of restarting it. Everything else is read from `drawn` and
 * its speed: tip, glow, fill, label and arrow cannot run out of step.
 */
export function attachStroke(svg: SVGSVGElement | null, look: StrokeLook) {
  const link = svg?.closest("a");
  if (!svg || !link) return undefined;

  const line = svg.querySelector<SVGPathElement>("[data-line]");
  const tips = svg.querySelectorAll<SVGPathElement>("[data-tip]");
  const glows = svg.querySelectorAll<SVGPathElement>("[data-glow]");
  const label = link.querySelector<HTMLElement>("[data-stroke-label]");
  const arrow = link.querySelector<SVGElement>("[data-stroke-arrow]");
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

  let shape = createCapsule(44, 44, inset);
  let start = 0; /* where the line begins on the outline */
  let way = 1; /* 1 clockwise, -1 the other way round */
  let hovered = false;

  let drawn = 0;
  let speed = 0;
  let trip = { from: 0, speed: 0, to: 0, time: 0, duration: 0 };
  let energy = 0;
  let passed = false;
  const swell = spring();
  const nudge = spring();

  /** Measures the link once and anchors the line at the pointer. */
  function anchor(event: PointerEvent, entering: boolean) {
    const box = svg!.getBoundingClientRect();
    if (!box.width || !box.height) return;
    shape = createCapsule(box.width, box.height, inset);
    for (const path of svg!.querySelectorAll("path")) {
      path.setAttribute("d", shape.path);
      // Dashes are then counted in our px, whatever the browser measures.
      path.setAttribute("pathLength", String(shape.length));
    }
    start = shape.nearest({ x: event.clientX - box.left, y: event.clientY - box.top });
    // Keep the direction the hand came with; straight in goes clockwise.
    const { ahead } = shape.at(start);
    const along = event.movementX * ahead.x + event.movementY * ahead.y;
    const forward = along < 0 ? -1 : 1;
    way = entering ? forward : -forward;
  }

  function travel(to: number) {
    const distance = Math.abs(to - drawn);
    const round = to ? look.draw : look.erase;
    const duration = round * (0.45 + 0.55 * Math.sqrt(distance));
    // From rest the line sets off with a little speed, so it answers at once.
    const push = to === 1 && drawn === 0 && speed === 0 ? 0.6 / duration : speed;
    trip = { from: drawn, speed: push, to, time: 0, duration };
    svg!.style.visibility = "visible";
    loop.start();
  }

  function advance(dt: number) {
    if (trip.time >= trip.duration) return;
    trip.time += dt;
    if (trip.time >= trip.duration) {
      drawn = trip.to;
      speed = 0;
      if (trip.to === 1) swell.velocity += look.pulse;
      return;
    }
    const u = trip.time / trip.duration;
    const way1 = trip.to - trip.from;
    const v = trip.speed * trip.duration;
    const c3 = 10 * way1 - 6 * v;
    const c4 = -15 * way1 + 8 * v;
    const c5 = 6 * way1 - 3 * v;
    drawn = trip.from + u * (v + u * u * (c3 + u * (c4 + u * c5)));
    speed = (v + u * u * (3 * c3 + u * (4 * c4 + u * 5 * c5))) / trip.duration;
  }

  /** One piece of the line that ends at the tip. */
  function piece(path: SVGPathElement | null, size: number, width: number) {
    if (!path) return;
    const total = shape.length;
    const end = clamp(drawn) * total;
    const length = Math.min(size, end);
    path.setAttribute("stroke-width", Math.max(0, width).toFixed(2));
    if (length >= total - 0.05) {
      // Closed: a plain outline without ends, so there is no seam to see.
      path.removeAttribute("stroke-dasharray");
      return;
    }
    const from = way > 0 ? start + end - length : start - end;
    path.setAttribute(
      "stroke-dasharray",
      `${Math.max(0.01, length).toFixed(2)} ${(total - length).toFixed(2)}`,
    );
    path.setAttribute("stroke-dashoffset", (total - shape.wrap(from)).toFixed(2));
  }

  function render() {
    const length = clamp(drawn) * shape.length;
    // Grows out of a point and shrinks back into one.
    const birth = clamp(length / 10);
    const width = (look.width + swell.value) * birth;

    piece(line, Infinity, width);
    tips.forEach((path, i) =>
      piece(path, taper[i], width + (look.bulge * energy * birth * (i + 1)) / taper.length),
    );
    glows.forEach((path, i) => {
      piece(path, halo[i].length, look.width + halo[i].extra * energy);
      path.setAttribute("stroke-opacity", (halo[i].opacity * energy * birth).toFixed(3));
    });

    link!.style.setProperty("--stroke-fill", clamp(drawn).toFixed(3));
    if (label) {
      // Leans after the tip and is back in place when the tip has stopped.
      const tip = shape.at(start + way * length);
      label.style.transform =
        energy > 0.01
          ? `translate(${(tip.x * energy * 1.1).toFixed(2)}px, ${(tip.y * energy * 0.7).toFixed(2)}px)`
          : "";
    }
    if (arrow) {
      const out = nudge.value * 2;
      arrow.style.transform =
        Math.abs(out) > 0.01 ? `translate(${out.toFixed(2)}px, ${(-out).toFixed(2)}px)` : "";
    }
  }

  /** Winds up as the tip comes near, shoots out when it passes the corner. */
  function moveArrow(dt: number) {
    const toCorner = shape.wrap(way * (shape.corner - start));
    const gap = toCorner - clamp(drawn) * shape.length;
    const covered = drawn > 0 && gap <= 0;
    if (covered && !passed && hovered) nudge.velocity += 7 * energy;
    passed = covered;
    const near = hovered && drawn > 0 ? clamp(1 - gap / windUp) : 0;
    const target = covered ? 1 : -0.3 * near;
    stepSpring(nudge, target, 340, 0.5, dt);
    return isSettled(nudge, target, 0.005);
  }

  function rest() {
    loop.stop();
    energy = 0;
    speed = 0;
    drawn = trip.to;
    trip.time = trip.duration;
    Object.assign(swell, spring());
    Object.assign(nudge, spring(drawn && !reduced.matches ? 1 : 0));
    passed = drawn === 1;
    render();
    if (!drawn) svg!.style.visibility = "";
  }

  const loop = createLoop((dt) => {
    advance(dt);
    const wanted = Math.min(1, Math.abs(speed) / fullSpeed);
    energy += (wanted - energy) * (1 - Math.exp(-dt * 20));
    stepSpring(swell, 0, 300, 0.45, dt);
    const arrowRests = !arrow || moveArrow(dt);

    if (
      trip.time >= trip.duration &&
      energy < 0.01 &&
      arrowRests &&
      isSettled(swell, 0, 0.01)
    ) {
      rest();
      return false;
    }
    render();
    return true;
  });

  function go(to: number) {
    if (reduced.matches) {
      trip = { from: to, speed: 0, to, time: 0, duration: 0 };
      svg!.style.visibility = "visible";
      rest();
    } else {
      travel(to);
    }
  }

  function enter(event: PointerEvent) {
    if (event.pointerType === "touch" || hovered) return;
    hovered = true;
    // A line that is still on its way back keeps its place and turns around.
    if (drawn <= 0) {
      drawn = 0;
      speed = 0;
      anchor(event, true);
    }
    go(1);
  }

  function leave(event: PointerEvent) {
    if (!hovered) return;
    hovered = false;
    // A closed outline has no visible start, so it may move to the exit.
    if (drawn >= 1 && event.type === "pointerleave") anchor(event, false);
    go(0);
  }

  link.dataset.stroke = "";
  link.addEventListener("pointerenter", enter);
  link.addEventListener("pointerleave", leave);
  link.addEventListener("pointercancel", leave);
  reduced.addEventListener("change", rest);

  return () => {
    loop.stop();
    link.removeEventListener("pointerenter", enter);
    link.removeEventListener("pointerleave", leave);
    link.removeEventListener("pointercancel", leave);
    reduced.removeEventListener("change", rest);
    delete link.dataset.stroke;
    link.style.removeProperty("--stroke-fill");
    svg.style.visibility = "";
    if (label) label.style.transform = "";
    if (arrow) arrow.style.transform = "";
  };
}
