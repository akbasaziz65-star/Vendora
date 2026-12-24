import {
  createFrame,
  shapePaths,
  showPiece,
  type Point,
} from "@/components/marketing/geometry";
import { createGlide } from "@/components/marketing/glide";

/** Middle of the 2px line, just inside the edge, and the corner of the card. */
const inset = 1;
const radius = 28;

/** Seconds for the way all around. A line that is half way needs less. */
const times = { hover: 0.62, leave: 0.44, open: 0.95, close: 0.5 };

/** Place and size of the surface, measured from the edge of the card, in px. */
export type Surface = Point & { width: number; height: number };

/**
 * The line around a card. On hover an accent line leaves the edge next to the
 * pointer, runs both ways around and drains toward the point where the pointer
 * goes. Opening paints over it in ink, from the corner of the toggle; closing
 * takes the ink back into the same corner.
 *
 * At rest the open card shows the plain `rect` of the styles, which needs no
 * measuring. `data-live` hides it while the two paths below are in charge.
 */
export function createCardOutline(svg: SVGSVGElement, open: boolean) {
  const group = svg.querySelector("g");
  const rest = svg.querySelector("rect");
  const accent = svg.querySelector<SVGPathElement>('[data-line="hover"]');
  const ink = svg.querySelector<SVGPathElement>('[data-line="open"]');
  const paths = [accent, ink].filter((path) => path !== null);

  const hover = createGlide();
  const drawn = createGlide(open ? 1 : 0);
  let frame = createFrame(100, 100, radius, inset);
  /** Middle of the accent line as a share of the way around. */
  let middle = 0;
  /** Position of the corner next to the toggle, where the ink begins. */
  let corner = 0;
  let hovered = false;
  /** The grid moves the surface at the moment. */
  let moving = false;

  function piece(path: SVGPathElement | null, value: number, center: number) {
    if (!path) return;
    path.style.visibility = value > 0 ? "visible" : "";
    if (value <= 0) return;
    const size = Math.min(1, value) * frame.length;
    showPiece(path, frame, center - size / 2, size);
  }

  function render() {
    const live = moving || hover.value > 0 || !drawn.resting;
    svg.toggleAttribute("data-live", live);
    if (live) {
      piece(accent, hover.value, middle * frame.length);
      piece(ink, drawn.value, corner);
    } else {
      for (const path of paths) path.style.visibility = "";
    }
  }

  function place({ x, y, width, height }: Surface) {
    // The grid has not measured its cards yet.
    if (width <= 0 || height <= 0) return;
    frame = createFrame(width, height, radius, inset);
    corner = frame.nearest({ x: width, y: 0 });
    shapePaths(paths, frame);
    // The drawing begins inside the 1px border of the card.
    group?.setAttribute(
      "transform",
      `translate(${(x - 1).toFixed(2)} ${(y - 1).toFixed(2)})`,
    );
  }

  function go(line: typeof hover, target: number, time: number) {
    line.go(target, time * (0.4 + 0.6 * Math.sqrt(Math.abs(target - line.value))));
  }

  return {
    get busy() {
      return !hover.resting || !drawn.resting;
    },

    /** Keeps the line on the edge of a surface that may still be moving. */
    follow(surface: Surface, surfaceMoves: boolean) {
      moving = surfaceMoves;
      if (hover.value > 0 || drawn.value > 0 || !drawn.resting) place(surface);
    },

    enter(point: Point, surface: Surface) {
      hovered = true;
      if (drawn.value > 0) return;
      if (hover.value <= 0) {
        place(surface);
        middle = frame.nearest(point) / frame.length;
      }
      go(hover, 1, times.hover);
    },
    leave(point: Point) {
      hovered = false;
      if (hover.value <= 0) return;
      // A closed line has no ends to see, so it may open anywhere.
      if (hover.value >= 1) middle = frame.nearest(point) / frame.length;
      go(hover, 0, times.leave);
    },

    open() {
      // The entrance of the first card belongs to the styles. From now on the
      // ink path is the only one that draws.
      if (rest) rest.style.animation = "none";
      go(drawn, 1, times.open);
    },
    close() {
      // The accent line waits under the ink and is there when it has gone.
      if (hovered) hover.set(1);
      go(drawn, 0, times.close);
    },

    step(dt: number) {
      hover.step(dt);
      drawn.step(dt);
      if (drawn.resting && drawn.value >= 1) hover.set(0);
      render();
    },
    /** Final state at once. */
    finish(isOpen: boolean) {
      drawn.set(Number(isOpen));
      hover.set(0);
      moving = false;
      render();
    },
  };
}
