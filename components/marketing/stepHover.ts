import { isSettled, spring, stepSpring } from "@/lib/motion";
import { boxIn, clamp, createFrame, shapePaths, showPiece, smooth, type Point } from "./geometry";

/** Degrees at the edge of a card, px that it rises, px to the eye (.step). */
const limit = 3.2;
const rise = 5;
const eye = 900;
/** Stacked pieces of the light on the edge: together they look like one taper. */
const pieces = [{ size: 1, width: 1.4 }, { size: 0.62, width: 2 }, { size: 0.28, width: 2.6 }];
const radius = 22;

export type Warp = (index: number, point: Point, depth: number) => Point;

/**
 * Tilt, lift and the light on the edge of the three step cards. The light sits
 * where a line from the middle of the card through the pointer meets the edge.
 * Everything is a spring, so the way back starts from wherever the card is.
 */
export function createStepHover(
  root: HTMLElement,
  steps: readonly HTMLElement[],
  { canMove, onEnter, wake }: { canMove(): boolean; onEnter(index: number): void; wake(): void },
) {
  const panels = steps.map((step) => ({
    step,
    card: step.querySelector<HTMLElement>("[data-variant]") ?? step,
    edge: step.querySelector<SVGSVGElement>("[data-edge]"),
    box: { left: 0, top: 0, width: 1, height: 1 },
    frame: createFrame(100, 100, radius, 1),
    x: spring(),
    y: spring(),
    lift: spring(),
    glow: spring(),
    place: spring(),
    goal: 0,
    moving: false,
  }));
  type Panel = (typeof panels)[number];
  const pointer = { x: 0, y: 0 };
  let hovered: Panel | undefined;

  function measure() {
    for (const panel of panels) panel.box = boxIn(root, panel.step);
  }

  /** Turns the light toward a point of the edge, the short way round. */
  function aim(panel: Panel, point: Point) {
    const { frame, place, glow } = panel;
    const at = frame.nearest(point);
    if (glow.value < 0.02) Object.assign(place, spring(at));
    panel.goal = place.value + frame.wrap(at - place.value + frame.length / 2) - frame.length / 2;
  }

  function draw({ card, edge, frame, x, y, lift, glow, place }: Panel) {
    const angle = Math.hypot(x.value, y.value);
    card.style.translate = `0 ${(-lift.value * rise).toFixed(2)}px`;
    card.style.rotate =
      angle < 0.01
        ? "none"
        : `${x.value.toFixed(3)} ${y.value.toFixed(3)} 0 ${angle.toFixed(3)}deg`;
    card.style.setProperty("--lean-x", (-y.value / limit).toFixed(3));
    card.style.setProperty("--lean-y", (x.value / limit).toFixed(3));
    if (!edge) return;
    const shown = clamp(glow.value);
    edge.style.visibility = shown > 0.01 ? "visible" : "";
    edge.querySelectorAll("path").forEach((path, i) => {
      const size = frame.length * 0.22 * shown * pieces[i].size;
      showPiece(path, frame, place.value - size / 2, size);
      path.setAttribute("stroke-width", (pieces[i].width * Math.min(1, shown * 1.6)).toFixed(2));
    });
  }

  function rest(panel: Panel) {
    const { card, edge, x, y, lift, glow, place } = panel;
    for (const state of [x, y, lift, glow, place]) Object.assign(state, spring());
    panel.moving = false;
    card.style.translate = "";
    card.style.rotate = "";
    card.style.removeProperty("--lean-x");
    card.style.removeProperty("--lean-y");
    if (edge) edge.style.visibility = "";
  }

  function move(event: PointerEvent) {
    if (event.pointerType === "touch" || !canMove()) return;
    pointer.x = event.clientX;
    pointer.y = event.clientY;
    const target = event.target instanceof Node ? event.target : null;
    const next = panels.find(({ step }) => step.contains(target));
    if (next !== hovered) {
      hovered = next;
      if (next) {
        measure();
        next.moving = true;
        next.frame = createFrame(next.card.offsetWidth, next.card.offsetHeight, radius, 1);
        if (next.edge) shapePaths(next.edge.querySelectorAll("path"), next.frame);
        onEnter(panels.indexOf(next));
      }
      wake();
    } else if (next) {
      wake();
    }
  }

  function leave() {
    if (!hovered) return;
    hovered = undefined;
    wake();
  }

  root.addEventListener("pointermove", move, { passive: true });
  root.addEventListener("pointerleave", leave);
  root.addEventListener("pointercancel", leave);

  function reset() {
    hovered = undefined;
    panels.forEach(rest);
  }

  return {
    measure,
    reset,

    /** One frame. False once every card is at rest or stands still. */
    step(dt: number) {
      // Read once, before the first write of the frame.
      const origin = root.getBoundingClientRect();
      let busy = false;
      for (const panel of panels) {
        if (!panel.moving) continue;
        const { box, x, y, lift, glow, place } = panel;
        const active = panel === hovered;
        let tiltX = 0;
        let tiltY = 0;
        let light = 0;
        if (active) {
          const dx = clamp(((pointer.x - origin.left - box.left) / box.width) * 2 - 1, -1);
          const dy = clamp(((pointer.y - origin.top - box.top) / box.height) * 2 - 1, -1);
          const distance = Math.hypot(dx, dy) || 1;
          // Calm in the middle, strongest at the edges and never past them.
          const angle = (Math.min(1, distance) ** 1.5 * limit) / distance;
          tiltX = dy * angle;
          tiltY = -dx * angle;
          const reach = Math.max(Math.abs(dx), Math.abs(dy), 0.02);
          aim(panel, {
            x: ((dx / reach + 1) / 2) * box.width,
            y: ((dy / reach + 1) / 2) * box.height,
          });
          light = 0.4 + 0.6 * smooth(reach);
        }
        stepSpring(x, tiltX, 150, 0.6, dt);
        stepSpring(y, tiltY, 150, 0.6, dt);
        stepSpring(lift, Number(active), 180, 0.55, dt);
        stepSpring(glow, light, active ? 130 : 160, active ? 0.75 : 1, dt);
        stepSpring(place, panel.goal, 110, 0.95, dt);
        const settled =
          isSettled(x, tiltX, 0.015) &&
          isSettled(y, tiltY, 0.015) &&
          isSettled(lift, Number(active), 0.01) &&
          isSettled(glow, light, 0.01) &&
          (!active || isSettled(place, panel.goal, 0.4));
        if (settled && !active) {
          rest(panel);
          continue;
        }
        if (!settled) busy = true;
        draw(panel);
      }
      return busy;
    },

    /** Where a point of a card is while the card is tilted and raised. */
    warp: ((index, { x, y }, depth) => {
      const { box, x: tiltX, y: tiltY, lift, moving } = panels[index];
      if (!moving) return { x, y };
      const dx = x - box.left - box.width / 2;
      const dy = y - box.top - box.height / 2;
      const turn = Math.PI / 180;
      const near = dy * Math.sin(tiltX.value * turn) - dx * Math.sin(tiltY.value * turn);
      const grow = eye / (eye - near) - 1;
      return {
        x: x + dx * grow - (tiltY.value / limit) * depth,
        y: y + dy * grow + (tiltX.value / limit) * depth * 0.75 - lift.value * rise,
      };
    }) as Warp,

    destroy() {
      reset();
      root.removeEventListener("pointermove", move);
      root.removeEventListener("pointerleave", leave);
      root.removeEventListener("pointercancel", leave);
    },
  };
}
