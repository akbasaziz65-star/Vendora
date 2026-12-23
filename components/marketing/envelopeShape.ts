/**
 * Geometry of the envelope, in units of its drawing. The middle of the body is
 * 0, 0. The server and the frame loop use the same functions, so the first
 * paint and the first frame are identical.
 */
export const body = { halfWidth: 66, top: -44, bottom: 44 };
const flapLength = 54;
/** Distance of the eye. Smaller means a stronger perspective. */
const eye = 430;
const samples = 9;
const sealAt = 7;

/**
 * Outline of the top flap, turned around the upper edge of the envelope.
 * `angle` is 0 when it is closed and 180 when it points straight up. `lag`
 * bends it: the tip follows the hinge like paper does. `outside` tells which
 * face the reader sees.
 */
export function flapShape(angle: number, lag: number) {
  const left: string[] = [];
  const right: string[] = [];
  let y = 0;
  let z = 0;
  let tip = 0;
  let seal = "";
  for (let i = 0; i <= samples; i++) {
    const part = i / samples;
    if (i) {
      // The paper bends, but it never passes through the pocket.
      const turn = (Math.max(0, angle - lag * part) * Math.PI) / 180;
      y += (Math.cos(turn) * flapLength) / samples;
      z += (Math.sin(turn) * flapLength) / samples;
    }
    const near = eye / (eye - z);
    // Straight sides that round off toward the tip.
    const half = (body.halfWidth - 3) * (1 - part) ** 0.94 + 4 * part;
    const at = (body.top + y) * near;
    left.push(`${(-half * near).toFixed(1)} ${at.toFixed(1)}`);
    right.unshift(`${(half * near).toFixed(1)} ${at.toFixed(1)}`);
    tip = at;
    if (i === sealAt) {
      const turn = (Math.max(0, angle - lag * part) * Math.PI) / 180;
      const flat = Math.max(0.04, Math.cos(turn));
      seal = `translate(0 ${at.toFixed(1)}) scale(${near.toFixed(3)} ${(near * flat).toFixed(3)})`;
    }
  }
  const outside = tip > body.top;
  const curve = outside ? 4 : -4;
  return {
    outside,
    /** Place of the seal, foreshortened with the paper it sticks to. */
    seal,
    d: `M${left.join("L")}Q0 ${(tip + curve).toFixed(1)} ${right.join("L")}Z`,
  };
}

export type EnvelopePose = {
  x: number;
  y: number;
  roll: number;
  /** Turn around the upright axis, in degrees. */
  yaw: number;
  /** Height above the ground, 0 lies on it. */
  lift: number;
  /** Positive values press it flat for a moment. */
  squash: number;
};

export const restingEnvelope: EnvelopePose = { x: 0, y: 0, roll: -10, yaw: -14, lift: 0, squash: 0 };

export function envelopeTransform({ x, y, roll, yaw, lift, squash }: EnvelopePose) {
  const turn = (yaw * Math.PI) / 180;
  return (
    `translate(${(110 + x).toFixed(2)} ${(142 + y - lift).toFixed(2)}) rotate(${roll.toFixed(2)}) ` +
    `skewY(${(yaw * 0.16).toFixed(2)}) scale(${(Math.cos(turn) * (1 + squash * 0.5)).toFixed(3)} ${(1 - squash).toFixed(3)})`
  );
}
