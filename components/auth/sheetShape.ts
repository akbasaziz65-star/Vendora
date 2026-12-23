/** A surface with round corners whose two sides can bend like a sheet. */
export type Sheet = {
  left: number;
  right: number;
  top: number;
  bottom: number;
  leftRadius: number;
  rightRadius: number;
  /** How far the middle of both sides is pushed to the right. */
  bow: number;
};

const n = (value: number) => value.toFixed(1);

/** One side. Its middle is pushed by `bow`; the ends stay upright, so they run
 *  into the corners without a kink. */
function flank(x: number, from: number, to: number, bow: number) {
  const middle = (from + to) / 2;
  const grip = (middle - from) * 0.52;
  return (
    `C${n(x)} ${n(from + grip)} ${n(x + bow)} ${n(middle - grip)} ${n(x + bow)} ${n(middle)}` +
    `C${n(x + bow)} ${n(middle + grip)} ${n(x)} ${n(to - grip)} ${n(x)} ${n(to)}`
  );
}

const bend = (radius: number, sweep: 0 | 1, x: number, y: number) =>
  `A${n(radius)} ${n(radius)} 0 0 ${sweep} ${n(x)} ${n(y)}`;

/** The whole outline, clockwise from the upper left. */
export function sheetPath({ left, right, top, bottom, leftRadius: l, rightRadius: r, bow }: Sheet) {
  return (
    `M${n(left + l)} ${n(top)}H${n(right - r)}` +
    bend(r, 1, right, top + r) +
    flank(right, top + r, bottom - r, bow) +
    bend(r, 1, right - r, bottom) +
    `H${n(left + l)}` +
    bend(l, 1, left, bottom - l) +
    flank(left, bottom - l, top + l, bow) +
    bend(l, 1, left + l, top) +
    "Z"
  );
}

/** Only one side with both of its corners, from top to bottom. */
export function sidePath(sheet: Sheet, side: "left" | "right") {
  const { top, bottom, bow } = sheet;
  const x = sheet[side];
  const radius = side === "left" ? sheet.leftRadius : sheet.rightRadius;
  const inner = side === "left" ? x + radius : x - radius;
  const sweep = side === "left" ? 0 : 1;
  return (
    `M${n(inner)} ${n(top)}` +
    bend(radius, sweep, x, top + radius) +
    flank(x, top + radius, bottom - radius, bow) +
    bend(radius, sweep, inner, bottom)
  );
}
