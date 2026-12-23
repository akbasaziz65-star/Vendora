/**
 * A real box in a parallel projection, turned to three visible faces. The
 * server and the frame loop share these functions.
 */
const width = 92;
const depth = 74;
const height = 62;

export type ParcelPose = {
  /** Turn and tilt toward the reader, in degrees. */
  yaw: number;
  pitch: number;
};
export const restingPose: ParcelPose = { yaw: 36, pitch: 29 };

const at = (value: number) => value.toFixed(2);

/**
 * `matrix` maps a face with its own upright coordinates onto the screen, so
 * tape and label stick to the box. `d` is the outline of the face in the
 * drawing, which keeps the lines equally thick.
 */
export function parcelFaces({ yaw, pitch }: ParcelPose) {
  const turn = (yaw * Math.PI) / 180;
  const tilt = (pitch * Math.PI) / 180;
  const [cosTurn, sinTurn] = [Math.cos(turn), Math.sin(turn)];
  const [cosTilt, sinTilt] = [Math.cos(tilt), Math.sin(tilt)];
  /** x to the right, y up from the ground, z toward the reader. */
  const project = (x: number, y: number, z: number) => [
    x * cosTurn + z * sinTurn,
    (z * cosTurn - x * sinTurn) * sinTilt - y * cosTilt,
  ];

  const right = project(1, 0, 0);
  const down = project(0, -1, 0);
  const front = project(0, 0, 1);

  function face(origin: number[], u: number[], v: number[], w: number, h: number) {
    const corner = (a: number, b: number) =>
      `${at(origin[0] + u[0] * a + v[0] * b)} ${at(origin[1] + u[1] * a + v[1] * b)}`;
    return {
      matrix: `matrix(${[...u, ...v].map((n) => n.toFixed(4)).join(" ")} ${at(origin[0])} ${at(origin[1])})`,
      d: `M${corner(0, 0)}L${corner(w, 0)}L${corner(w, h)}L${corner(0, h)}Z`,
    };
  }

  const back = project(-width / 2, height, -depth / 2);
  return {
    top: face(back, right, front, width, depth),
    front: face(project(-width / 2, height, depth / 2), right, down, width, height),
    side: face(back, front, down, depth, height),
  };
}
export type ParcelFace = keyof ReturnType<typeof parcelFaces>;

export type ParcelPlace = {
  x: number;
  /** Height above the ground. */
  y: number;
  roll: number;
  /** 0 is its own shape, positive values press it flat. */
  squash: number;
};

/** Everything hangs on the middle of the footprint, at 110, 168. */
export function parcelTransform({ x, y, roll, squash }: ParcelPlace) {
  return (
    `translate(${at(110 + x)} ${at(168 - y)}) rotate(${at(roll)}) ` +
    `scale(${(1 + squash * 0.55).toFixed(3)} ${(1 - squash).toFixed(3)})`
  );
}

/** The shadow stays on the ground: smaller, paler and softer from above. */
export function parcelShadow({ x, y }: Pick<ParcelPlace, "x" | "y">) {
  const high = Math.min(1, Math.max(0, y) / 90);
  return [0, 1, 2].map((ring) => ({
    transform:
      `translate(${at(110 + x * 0.8)} 170) ` +
      `scale(${(1 - 0.3 * high + (ring - 1) * (0.05 + 0.16 * high)).toFixed(3)})`,
    opacity: (0.075 * (1 - 0.62 * high)).toFixed(3),
  }));
}
