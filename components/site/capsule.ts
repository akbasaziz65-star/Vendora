export type Point = { x: number; y: number };

/**
 * Outline of a pill as one line. Positions are lengths in px, clockwise from
 * the left end of the upper edge, so equal steps look equally fast on the
 * straight edges and around the ends.
 */
export function createCapsule(width: number, height: number, inset: number) {
  const radius = height / 2 - inset;
  const edge = Math.max(0, width - height); /* length of one straight edge */
  const bend = Math.PI * radius;
  const length = 2 * (edge + bend);
  const left = height / 2;
  const right = left + edge;
  const middle = height / 2;

  const wrap = (at: number) => ((at % length) + length) % length;

  return {
    length,
    wrap,
    /** The upper right, where the arrow of the button points to. */
    corner: edge + bend / 4,
    path:
      `M${left} ${inset}h${edge}a${radius} ${radius} 0 0 1 0 ${2 * radius}` +
      `h${-edge}a${radius} ${radius} 0 0 1 0 ${-2 * radius}z`,

    /** Position on the outline that is closest to a point. */
    nearest({ x, y }: Point) {
      if (x > right) {
        return edge + radius * (Math.atan2(y - middle, x - right) + Math.PI / 2);
      }
      if (x < left) {
        const angle = Math.atan2(y - middle, x - left);
        const turn = angle < 0 ? angle + 2 * Math.PI : angle;
        return wrap(2 * edge + bend + radius * (turn - Math.PI / 2));
      }
      return y < middle ? x - left : edge + bend + (right - x);
    },

    /** Offset from the center, -1 to 1 on both axes, and the way ahead. */
    at(position: number) {
      const s = wrap(position);
      let x = left + s;
      let y = inset;
      let ahead: Point = { x: 1, y: 0 };
      if (s > 2 * edge + bend || (s > edge && s < edge + bend)) {
        const first = s < edge + bend;
        const angle = (s - (first ? edge : 2 * edge + bend)) / radius + (first ? -1 : 1) * (Math.PI / 2);
        x = (first ? right : left) + radius * Math.cos(angle);
        y = middle + radius * Math.sin(angle);
        ahead = { x: -Math.sin(angle), y: Math.cos(angle) };
      } else if (s >= edge + bend) {
        x = right - (s - edge - bend);
        y = height - inset;
        ahead = { x: -1, y: 0 };
      }
      return {
        x: (x - width / 2) / (width / 2),
        y: (y - middle) / middle,
        ahead,
      };
    },
  };
}
