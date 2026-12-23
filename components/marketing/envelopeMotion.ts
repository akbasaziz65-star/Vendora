import { createLoop, isSettled, spring, stepSpring } from "@/lib/motion";
import { envelopeTransform, flapShape, restingEnvelope } from "./envelopeShape";
import { clamp, smooth } from "./geometry";

/** How far the letter comes out. More would show its lower edge. */
const raise = 47;
/** Degrees at which the flap is out of the way of the letter, and back. */
const clear = 140;
const line = { from: -44, length: 88, y: -5 };

/** What the drawing may know about the field. Never what is in it. */
export type FieldState = { empty: boolean; valid: boolean };

/**
 * An envelope as a small machine. Flap and letter have a goal each, and one may
 * only move when the other is out of its way:
 *
 *   open   the envelope turns to the reader, dips, the flap swings up; past
 *          140 degrees the letter rises, then its lines are drawn
 *   close  the letter goes in first; the flap falls when it is inside
 *
 * A change of mind only changes the goals, so any mix of quick focus and blur
 * ends in a possible position: the letter never passes through the flap.
 */
export function createEnvelope(svg: SVGSVGElement) {
  const find = (selector: string) => svg.querySelector<SVGElement>(selector);
  const sheetParts = {
    body: find("[data-body]"),
    inside: find('[data-flap="inside"]'),
    outside: find('[data-flap="outside"]'),
    shade: find('[data-flap="shade"]'),
    front: find("[data-front]"),
    seal: find("[data-seal]"),
    letter: find("[data-letter-sheet]"),
    written: find("[data-written]"),
    pen: find("[data-pen]"),
    near: find('[data-shadow="near"]'),
    far: find('[data-shadow="far"]'),
  };
  const lines = svg.querySelectorAll<SVGElement>("[data-line]");
  const stars = svg.querySelectorAll<SVGElement>("[data-star]");

  const x = spring();
  const y = spring();
  const roll = spring(restingEnvelope.roll);
  const yaw = spring(restingEnvelope.yaw);
  const lift = spring();
  const squash = spring();
  const flap = spring();
  const lag = spring();
  const letter = spring();
  const ink = spring();
  const written = spring();
  const pen = spring();
  const nib = spring();
  const glint = spring(1);
  const turn = spring();

  let away = false;
  let open = false;
  /** Seconds in which the envelope dips before the flap lets go. */
  let ready = 0;
  /** Seconds since the last key. */
  let quiet = 9;
  let goal = 0;
  let side = 1;
  let starGoal = 0;

  const set = (node: SVGElement | null, name: string, value: string) =>
    node?.setAttribute(name, value);

  function render() {
    const p = sheetParts;
    set(p.body, "transform", envelopeTransform({
      x: x.value, y: y.value, roll: roll.value, yaw: yaw.value, lift: lift.value, squash: squash.value,
    }));

    const { d, outside, seal } = flapShape(flap.value, lag.value);
    set(outside ? p.outside : p.inside, "d", d);
    set(p.inside, "visibility", outside ? "hidden" : "visible");
    set(p.front, "visibility", outside ? "visible" : "hidden");
    if (outside) {
      set(p.shade, "d", d);
      // The paper loses the light as it stands up.
      set(p.shade, "opacity", (0.2 * smooth(flap.value / 84)).toFixed(3));
      set(p.seal, "transform", seal);
    }

    set(p.letter, "transform",
      `translate(0 ${(-letter.value).toFixed(2)}) rotate(${clamp(letter.velocity * 0.008, -2.4, 2.4).toFixed(2)} 0 40)`);
    lines.forEach((node, i) => {
      set(node, "stroke-dasharray", `${clamp(ink.value * 1.7 - i * 0.35).toFixed(3)} 2`);
    });
    const done = clamp(written.value);
    set(p.written, "stroke-dasharray", `${done.toFixed(3)} 2`);
    set(p.written, "opacity", done > 0.004 ? "1" : "0");
    const shown = clamp(pen.value);
    set(p.pen, "opacity", shown.toFixed(2));
    set(p.pen, "transform",
      `translate(${(line.from + line.length * done + 1).toFixed(1)} ${(line.y - 1 - (1 - shown) * 9 - Math.abs(nib.value) * 0.5).toFixed(1)}) ` +
      `rotate(${(nib.value * 2.2).toFixed(1)})`);

    // Two flat shadows cross over: tight on the ground, wide in the air.
    const high = clamp(lift.value / 46);
    const ground = `translate(${(x.value * 0.9).toFixed(1)} 0)`;
    set(p.near, "transform", ground);
    set(p.far, "transform", ground);
    set(p.near, "opacity", (0.14 * (1 - high) ** 1.5).toFixed(3));
    set(p.far, "opacity", (0.075 * smooth(high * 2) * (1 - high * 0.45)).toFixed(3));

    stars.forEach((star, i) => {
      const size = Math.max(0, glint.value) * (1 + clamp(Math.abs(turn.velocity) / 900) * 0.25);
      set(star, "transform",
        `rotate(${(turn.value * (i ? -1 : 1)).toFixed(1)}) scale(${size.toFixed(3)})`);
    });
    svg.style.visibility = away && Math.abs(x.value) > 60 ? "hidden" : "";
  }

  const loop = createLoop((dt) => {
    ready = Math.max(0, ready - dt);
    quiet += dt;
    const writing = open && quiet < 1.1;
    const goals = {
      roll: open ? -3 : restingEnvelope.roll,
      yaw: open ? 5 : restingEnvelope.yaw,
      // Glides in and touches down where it comes to rest.
      lift: Math.max(open && !ready ? 17 : 0, clamp(Math.abs(x.value) / 130) * 52),
      flap: (open && !ready) || letter.value > 2.5 ? 180 : 0,
      letter: open && flap.value > clear ? raise : 0,
      ink: open && letter.value > raise * 0.55 ? 1 : 0,
      written: open ? goal : 0,
    };

    stepSpring(x, 0, 58, 0.7, dt);
    stepSpring(y, 0, 58, 0.8, dt);
    stepSpring(roll, goals.roll, 74, 0.42, dt);
    stepSpring(yaw, goals.yaw, 80, 0.6, dt);
    stepSpring(lift, goals.lift, 88, 0.52, dt);
    if (lift.value < 0) {
      // Touches the ground: the paper gives and it hops once more.
      squash.velocity += -lift.velocity * 0.004;
      lift.value = 0;
      lift.velocity *= -0.3;
    }
    stepSpring(squash, ready ? 0.045 : 0, 340, ready ? 1 : 0.4, dt);

    stepSpring(flap, goals.flap, goals.flap ? 92 : 78, goals.flap ? 0.66 : 0.8, dt);
    if (flap.value < 0) {
      squash.velocity += Math.min(0.5, -flap.velocity * 0.0012);
      flap.value = 0;
      flap.velocity *= -0.24;
    }
    flap.value = Math.min(flap.value, 194);
    stepSpring(lag, clamp(flap.velocity * 0.075, -52, 52), 240, 0.55, dt);

    stepSpring(letter, goals.letter, goals.letter ? 84 : 150, goals.letter ? 0.58 : 1, dt);
    letter.value = clamp(letter.value, 0, raise + 3);
    stepSpring(ink, goals.ink, goals.ink ? 34 : 200, 1, dt);
    stepSpring(written, goals.written, 90, 0.95, dt);
    stepSpring(pen, writing ? 1 : 0, 170, 1, dt);
    stepSpring(nib, 0, 620, 0.3, dt);
    stepSpring(glint, away ? 0 : 1, 150, 0.5, dt);
    stepSpring(turn, starGoal, 60, 0.55, dt);

    render();
    const resting =
      isSettled(x, 0, 0.05) &&
      isSettled(y, 0, 0.05) &&
      isSettled(roll, goals.roll, 0.02) &&
      isSettled(yaw, goals.yaw, 0.03) &&
      isSettled(lift, goals.lift, 0.03) &&
      isSettled(squash, 0, 0.001) &&
      isSettled(flap, goals.flap, 0.1) &&
      isSettled(lag, 0, 0.1) &&
      isSettled(letter, goals.letter, 0.05) &&
      isSettled(ink, goals.ink, 0.004) &&
      isSettled(written, goals.written, 0.004) &&
      isSettled(pen, writing ? 1 : 0, 0.01) &&
      isSettled(nib, 0, 0.02) &&
      isSettled(glint, 1, 0.005) &&
      isSettled(turn, starGoal, 0.2);
    // Also stays awake for the pen, which is put away after a short pause.
    return !resting || ready > 0 || writing;
  });

  function place(from: number) {
    Object.assign(x, spring(from));
    Object.assign(y, spring(from ? -34 : 0));
    Object.assign(roll, spring(from ? -52 : restingEnvelope.roll));
    Object.assign(yaw, spring(from ? 38 : restingEnvelope.yaw));
    Object.assign(lift, spring(from ? 58 : 0));
    for (const state of [squash, flap, lag, letter, ink, written, pen, nib]) {
      Object.assign(state, spring());
    }
    Object.assign(glint, spring(from ? 0 : 1));
    Object.assign(turn, spring(from ? -170 : 0));
    starGoal = 0;
    ready = 0;
  }

  return {
    /** Puts it out of sight, `distance` units to the left. */
    hide(distance: number) {
      loop.stop();
      away = true;
      open = false;
      goal = 0;
      place(-distance);
      render();
    },
    /** Flies in from there, or stays where it is. */
    arrive() {
      away = false;
      loop.start();
    },
    /** Final state at once. */
    rest() {
      loop.stop();
      away = false;
      open = false;
      place(0);
      render();
    },
    open() {
      if (open) return;
      away = false;
      open = true;
      // Nothing to wait for if the flap is on its way already.
      ready = flap.value < 4 ? 0.12 : 0;
      starGoal += 90;
      loop.start();
    },
    close() {
      if (!open) return;
      open = false;
      starGoal -= 90;
      loop.start();
    },
    /** One key went down. A finished address completes the line. */
    write({ empty, valid }: FieldState, key: boolean) {
      const before = goal;
      if (empty) goal = 0;
      else if (valid) goal = 1;
      else goal = before >= 1 ? 0.8 : goal + (0.9 - goal) * 0.13;
      if (key) {
        quiet = 0;
        side = -side;
        nib.velocity += side * 46;
      }
      if (goal === 1 && before < 1) turn.velocity += 420;
      if (open) loop.start();
    },
    /** Something heavy has landed on the same table. */
    bump(strength: number) {
      if (away) return;
      lift.velocity += 95 * strength;
      roll.velocity += 26 * strength;
      loop.start();
    },
    stop: loop.stop,
  };
}
