export type Point = { x: number; y: number };

export const clamp = (value: number, min = 0, max = 1) =>
  Math.min(max, Math.max(min, value));

/** 0 to 1 with a soft start and a soft end. */
export const smooth = (value: number) => {
  const t = clamp(value);
  return t * t * (3 - 2 * t);
};

/** Place of an element inside `root` from layout alone, without transforms. */
export function boxIn(root: HTMLElement, element: HTMLElement) {
  let left = 0;
  let top = 0;
  let node: Element | null = element;
  while (node instanceof HTMLElement && node !== root) {
    left += node.offsetLeft + (node === element ? 0 : node.clientLeft);
    top += node.offsetTop + (node === element ? 0 : node.clientTop);
    node = node.offsetParent;
  }
  return { left, top, width: element.offsetWidth, height: element.offsetHeight };
}

/**
 * Outline of a box with round corners as one line. Positions are lengths in
 * px, clockwise from the left end of the upper edge.
 */
export function createFrame(width: number, height: number, radius: number, inset: number) {
  const right = width - inset;
  const bottom = height - inset;
  const r = Math.max(0, Math.min(radius - inset, (right - inset) / 2, (bottom - inset) / 2));
  const across = right - inset - 2 * r;
  const down = bottom - inset - 2 * r;
  const bend = (Math.PI * r) / 2;
  const length = 2 * (across + down) + 4 * bend;

  /** Upper edge, corner, right edge, corner, lower edge, corner, left, corner. */
  const starts = [0];
  for (const piece of [across, bend, down, bend, across, bend, down]) {
    starts.push(starts[starts.length - 1] + piece);
  }

  const wrap = (at: number) => ((at % length) + length) % length;

  return {
    length,
    wrap,
    path:
      `M${inset + r} ${inset}h${across}a${r} ${r} 0 0 1 ${r} ${r}v${down}` +
      `a${r} ${r} 0 0 1 ${-r} ${r}h${-across}a${r} ${r} 0 0 1 ${-r} ${-r}v${-down}` +
      `a${r} ${r} 0 0 1 ${r} ${-r}z`,

    /** Position on the outline that is closest to a point, inside or outside. */
    nearest({ x, y }: Point) {
      const coreX = clamp(x, inset + r, right - r);
      const coreY = clamp(y, inset + r, bottom - r);
      const dx = x - coreX;
      const dy = y - coreY;
      if (dx && dy) {
        const turn = Math.atan2(dy, dx);
        if (dx > 0) return dy < 0 ? starts[1] + r * (turn + Math.PI / 2) : starts[3] + r * turn;
        return dy > 0 ? starts[5] + r * (turn - Math.PI / 2) : starts[7] + r * (turn + Math.PI);
      }
      const gaps = [y - inset, right - x, bottom - y, x - inset];
      let side = gaps.indexOf(Math.min(...gaps));
      if (dy) side = dy < 0 ? 0 : 2;
      if (dx) side = dx > 0 ? 1 : 3;
      const along = [
        coreX - inset - r,
        coreY - inset - r,
        right - r - coreX,
        bottom - r - coreY,
      ][side];
      return starts[side * 2] + along;
    },

    /** The point at a position. */
    at(position: number): Point {
      const s = wrap(position);
      let piece = 7;
      while (starts[piece] > s) piece -= 1;
      const along = s - starts[piece];
      const x1 = inset + r;
      const x2 = right - r;
      const y1 = inset + r;
      const y2 = bottom - r;
      if (piece % 2) {
        const [cx, cy] = [[x2, y1], [x2, y2], [x1, y2], [x1, y1]][(piece - 1) / 2];
        const turn = along / (r || 1) + ((piece - 3) / 2) * (Math.PI / 2);
        return { x: cx + r * Math.cos(turn), y: cy + r * Math.sin(turn) };
      }
      return [
        { x: x1 + along, y: inset },
        { x: right, y: y1 + along },
        { x: x2 - along, y: bottom },
        { x: inset, y: y2 - along },
      ][piece / 2];
    },

    /** 1 in the middle of a corner, 0 on the straight edges, soft in between. */
    cornerness(position: number) {
      const s = wrap(position);
      const width = bend / 2 + 36;
      let most = 0;
      for (const corner of [1, 3, 5, 7]) {
        const gap = Math.abs(s - starts[corner] - bend / 2);
        most = Math.max(most, 1 - Math.min(gap, length - gap) / width);
      }
      return smooth(most);
    },
  };
}
type Frame = ReturnType<typeof createFrame>;

/** Gives the paths of an outline their shape. Dashes are then counted in px. */
export function shapePaths(paths: Iterable<SVGPathElement>, frame: Frame) {
  for (const path of paths) {
    path.setAttribute("d", frame.path);
    path.setAttribute("pathLength", String(frame.length));
  }
}

/** Shows only the piece of a closed outline that begins at `from`. */
export function showPiece(path: SVGPathElement, frame: Frame, from: number, size: number) {
  const { length, wrap } = frame;
  if (size >= length - 0.05) {
    // Closed: a plain outline without ends, so there is no seam to see.
    path.removeAttribute("stroke-dasharray");
    return;
  }
  const shown = Math.max(0.01, size);
  path.setAttribute("stroke-dasharray", `${shown.toFixed(2)} ${(length - shown).toFixed(2)}`);
  path.setAttribute("stroke-dashoffset", (length - wrap(from)).toFixed(2));
}
