import { spring } from "@/lib/motion";

/** Lengths in units of the 120 unit seal, seconds and radians. */
const tip = 13.25; /* center of the star to one of its four points */
const wall = 45; /* just inside the baseline of the lettering */
const cruise = 46;
const inertia = tip * tip * 0.28;
const bounce = 0.92;
const friction = 0.22;
const slice = 1 / 240;

/**
 * A four pointed star in a round room. Each tip collides on its own, so a hit
 * off the center also changes the spin. The letters are springs coupled to
 * their neighbours: the one that is hit leads and a small wave runs outwards.
 * It always starts the same way, there is no randomness.
 */
export function createSealPhysics(angles: readonly number[]) {
  const letters = angles.map(() => spring());
  const star = { x: 0, y: 0, turn: 0 };
  let vx = Math.cos(-0.72) * 0.01;
  let vy = Math.sin(-0.72) * 0.01;
  let spin = 0;
  let hits = 0;
  let rest = 0;

  function push(angle: number, strength: number) {
    letters.forEach((letter, i) => {
      const turn = Math.atan2(Math.sin(angles[i] - angle), Math.cos(angles[i] - angle));
      letter.velocity += 190 * strength * Math.exp(-(((turn * 46) / 7.5) ** 2));
    });
  }

  function collide(corner: number) {
    const rx = tip * Math.cos(star.turn + (corner * Math.PI) / 2);
    const ry = tip * Math.sin(star.turn + (corner * Math.PI) / 2);
    const px = star.x + rx;
    const py = star.y + ry;
    const distance = Math.hypot(px, py);
    if (distance <= wall) return;

    // Normal toward the center, tangent along the wall.
    const nx = -px / distance;
    const ny = -py / distance;
    const tx = -ny;
    const ty = nx;
    star.x += nx * (distance - wall);
    star.y += ny * (distance - wall);

    const cx = vx - spin * ry;
    const cy = vy + spin * rx;
    const approach = cx * nx + cy * ny;
    if (approach >= 0) return;

    const armN = rx * ny - ry * nx;
    const impulse = (-(1 + bounce) * approach) / (1 + (armN * armN) / inertia);
    const armT = rx * ty - ry * tx;
    const slip = -(cx * tx + cy * ty) / (1 + (armT * armT) / inertia);
    const grip = Math.max(-friction * impulse, Math.min(friction * impulse, slip));
    vx += impulse * nx + grip * tx;
    vy += impulse * ny + grip * ty;
    spin += (armN * impulse + armT * grip) / inertia;
    spin = Math.max(-4.2, Math.min(4.2, spin));

    // Keep the way out between a head-on return and sliding along the wall.
    // The small offset stops the path from closing into a fixed figure.
    const speed = Math.hypot(vx, vy);
    let out = Math.atan2(vx * tx + vy * ty, vx * nx + vy * ny);
    out += (((hits * 0.618034) % 1) - 0.5) * 0.3;
    out = Math.sign(out || 1) * Math.min(0.95, Math.max(0.2, Math.abs(out)));
    vx = (nx * Math.cos(out) + tx * Math.sin(out)) * speed;
    vy = (ny * Math.cos(out) + ty * Math.sin(out)) * speed;

    hits += 1;
    push(Math.atan2(py, px), Math.min(1, -approach / 62));
  }

  function step() {
    // Hits cost energy; the star slowly finds its cruising speed again.
    const speed = Math.hypot(vx, vy) || 1e-6;
    const next = speed + (cruise - speed) * (1 - Math.exp(-slice / 0.55));
    vx *= next / speed;
    vy *= next / speed;
    spin += ((spin < 0 ? -1.7 : 1.7) - spin) * (1 - Math.exp(-slice / 1.6));
    star.x += vx * slice;
    star.y += vy * slice;
    star.turn += spin * slice;
    for (let corner = 0; corner < 4; corner++) collide(corner);

    const count = letters.length;
    const before = letters.map((letter) => letter.value);
    letters.forEach((letter, i) => {
      const sides = before[(i + 1) % count] + before[(i + count - 1) % count];
      letter.velocity +=
        (520 * (sides - 2 * before[i]) - 360 * before[i] - 9.5 * letter.velocity) * slice;
      letter.value += letter.velocity * slice;
    });
  }

  return {
    star,
    letters,
    advance(dt: number) {
      for (rest += dt; rest >= slice; rest -= slice) step();
    },
  };
}
