import { createLoop, isSettled, spring, stepSpring } from "@/lib/motion";
import { clamp } from "./geometry";
import { createGlide } from "./glide";
import { parcelFaces, parcelShadow, parcelTransform, restingPose, type ParcelFace } from "./parcelShape";

/** Units per second squared, and how much speed a landing gives back. */
const gravity = 2300;
const bounce = 0.31;
const slice = 1 / 240;
const sides: ParcelFace[] = ["side", "front", "top"];

/**
 * A box with weight. In the air only gravity acts on it; it lands, gives way
 * and bounces. While the button is pointed at, an invisible hand holds it: it
 * rises, turns and shows more of its top. Letting go drops it from there.
 */
export function createParcel(svg: SVGSVGElement, onLand: (strength: number) => void) {
  const box = svg.querySelector("[data-box]");
  const parts = sides.map((side) => ({
    side,
    outline: svg.querySelector(`[data-outline="${side}"]`),
    face: svg.querySelector(`[data-face="${side}"]`),
  }));
  const shadows = svg.querySelectorAll("[data-shadow]");
  const dust = svg.querySelector("[data-dust]");
  const band = svg.querySelector("[data-gleam]");
  const stars = svg.querySelectorAll("[data-star]");

  const x = spring();
  const height = spring();
  const roll = spring();
  const yaw = spring();
  const pitch = spring();
  const squash = spring();
  const turn = spring();
  const glint = spring(1);
  const gleam = createGlide();
  const puff = createGlide(1);
  let away = false;
  let held = false;
  let pressed = false;
  let starGoal = 0;

  function render() {
    box?.setAttribute("transform", parcelTransform({
      x: x.value, y: height.value, roll: roll.value, squash: squash.value,
    }));
    const faces = parcelFaces({ yaw: restingPose.yaw + yaw.value, pitch: restingPose.pitch + pitch.value });
    for (const { side, outline, face } of parts) {
      outline?.setAttribute("d", faces[side].d);
      face?.setAttribute("transform", faces[side].matrix);
    }
    parcelShadow({ x: x.value, y: height.value }).forEach(({ transform, opacity }, i) => {
      shadows[i]?.setAttribute("transform", transform);
      shadows[i]?.setAttribute("opacity", opacity);
    });
    band?.setAttribute("transform", `translate(0 ${(-16 + gleam.value * 106).toFixed(1)})`);
    const flown = clamp(puff.value);
    dust?.setAttribute("opacity", (flown < 1 ? 1 - flown : 0).toFixed(2));
    dust?.setAttribute("transform",
      `translate(110 184) scale(${(0.86 + 0.26 * flown).toFixed(3)} ${(0.9 + 0.2 * flown).toFixed(3)}) translate(-110 -184)`);
    stars.forEach((star, i) => {
      const size = Math.max(0, glint.value) * (held ? 1.14 : 1);
      star.setAttribute("transform",
        `rotate(${(turn.value * (i ? -0.7 : 1)).toFixed(1)}) scale(${size.toFixed(3)})`);
    });
    svg.style.visibility = away ? "hidden" : "";
  }

  /** Free fall in fixed slices, so it lands alike on every screen. */
  function fall(dt: number) {
    for (let left = dt; left > 1e-6; left -= slice) {
      const h = Math.min(slice, left);
      height.velocity -= gravity * h;
      height.value += height.velocity * h;
      if (height.value > 0) continue;
      const speed = -height.velocity;
      height.value = 0;
      if (speed < 40) {
        height.velocity = 0;
        return;
      }
      height.velocity = speed * bounce;
      squash.velocity += speed * 0.0026;
      roll.velocity += speed * 0.05 * (roll.value < 0 ? 1 : -1);
      if (speed > 620) {
        puff.set(0);
        puff.go(1, 0.5);
        onLand(clamp(speed / 1200));
      }
    }
  }

  const loop = createLoop((dt) => {
    if (held) stepSpring(height, pressed ? 13 : 31, pressed ? 420 : 125, pressed ? 0.7 : 0.5, dt);
    else fall(dt);
    stepSpring(x, 0, 46, 1, dt);
    stepSpring(roll, held ? -4 : 0, 105, held ? 0.42 : 0.36, dt);
    stepSpring(yaw, held ? 11 : 0, 78, 0.5, dt);
    stepSpring(pitch, held ? 5 : 0, 78, 0.55, dt);
    stepSpring(squash, 0, 430, 0.3, dt);
    stepSpring(turn, starGoal, 62, 0.5, dt);
    stepSpring(glint, 1, 150, 0.5, dt);
    gleam.step(dt);
    puff.step(dt);

    render();
    const grounded = held
      ? isSettled(height, pressed ? 13 : 31, 0.05)
      : height.value === 0 && height.velocity === 0;
    return !(
      grounded &&
      isSettled(x, 0, 0.05) &&
      isSettled(roll, held ? -4 : 0, 0.02) &&
      isSettled(yaw, held ? 11 : 0, 0.03) &&
      isSettled(pitch, held ? 5 : 0, 0.03) &&
      isSettled(squash, 0, 0.0008) &&
      isSettled(turn, starGoal, 0.2) &&
      isSettled(glint, 1, 0.005) &&
      gleam.resting &&
      puff.resting
    );
  });

  function place(high: number) {
    Object.assign(x, spring(high ? 62 : 0));
    Object.assign(height, spring(high));
    Object.assign(roll, spring(high ? 17 : 0));
    Object.assign(yaw, spring(high ? -34 : 0));
    Object.assign(pitch, spring(high ? 12 : 0));
    Object.assign(squash, spring());
    Object.assign(turn, spring(high ? -140 : 0));
    Object.assign(glint, spring(high ? 0 : 1));
    starGoal = 0;
    gleam.set(0);
    puff.set(1);
  }

  return {
    /** Puts it out of sight, `distance` units above the ground. */
    hide(distance: number) {
      loop.stop();
      away = true;
      held = false;
      pressed = false;
      place(distance);
      render();
    },
    drop() {
      away = false;
      loop.start();
    },
    /** Final state at once. */
    rest() {
      loop.stop();
      away = held = pressed = false;
      place(0);
      render();
    },
    hold() {
      if (held || away) return;
      held = true;
      starGoal += 90;
      gleam.set(0);
      gleam.go(1, 0.9);
      loop.start();
    },
    release() {
      if (!held) return;
      held = false;
      pressed = false;
      starGoal -= 90;
      loop.start();
    },
    press(down: boolean) {
      if (!held || pressed === down) return;
      pressed = down;
      loop.start();
    },
    stop: loop.stop,
  };
}
