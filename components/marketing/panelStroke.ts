import { createLoop, isSettled, spring, stepSpring } from "@/lib/motion";
import { boxIn, clamp, createFrame, shapePaths, showPiece } from "./geometry";
import { createGlide } from "./glide";

const inset = 1.5;
const steps = 72;
/** Extra effort in the middle of a corner: the ends slow down like a pen. */
const effort = 1.5;
const drawTime = 1.05;
const eraseTime = 0.7;

/**
 * The outline of the panel. It starts at the point of the edge that is nearest
 * to the field, runs both ways around at once and closes on the far side. On
 * the way back it drains into the same point.
 *
 * Both ends share one progress from 0 to 1. A table per direction turns it
 * into a length, because each end meets its corners at another moment.
 */
export function createPanelStroke(panel: HTMLElement, svg: SVGSVGElement) {
  const main = svg.querySelector<SVGPathElement>("[data-line]");
  const tips = svg.querySelectorAll<SVGPathElement>("[data-tip]");
  const glows = svg.querySelectorAll<SVGPathElement>("[data-glow]");
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const progress = createGlide();
  const swell = spring();
  let frame = createFrame(100, 100, 28, inset);
  let start = 0;
  let tables: number[][] = [];
  let field: HTMLElement | undefined;
  let wanted = 0;
  let energy = 0;

  function measure() {
    if (!field) return;
    const { offsetWidth: width, offsetHeight: height } = panel;
    const radius = parseFloat(getComputedStyle(panel).borderTopLeftRadius) || 28;
    const box = boxIn(panel, field);
    frame = createFrame(width, height, radius, inset);
    shapePaths(svg.querySelectorAll("path"), frame);
    start = frame.nearest({ x: box.left + box.width / 2, y: box.top + box.height / 2 });
    tables = [1, -1].map((way) => {
      const costs = [0];
      for (let i = 1; i <= steps; i++) {
        const at = start + (way * (i - 0.5) * frame.length) / 2 / steps;
        costs.push(costs[i - 1] + 1 + effort * frame.cornerness(at));
      }
      return costs.map((cost) => cost / costs[steps]);
    });
  }

  /** Length that an end has run, for a progress from 0 to 1. */
  function run(table: number[], at: number) {
    if (at >= 1) return frame.length / 2;
    let i = 1;
    while (table[i] < at) i += 1;
    const part = (at - table[i - 1]) / (table[i] - table[i - 1]);
    return ((i - 1 + part) * frame.length) / 2 / steps;
  }

  function render() {
    const drawn = clamp(progress.value);
    svg.style.visibility = drawn > 0 ? "visible" : "";
    if (!drawn || !main) return;
    const ahead = run(tables[0], drawn);
    const behind = run(tables[1], drawn);
    const birth = clamp((ahead + behind) / 24);
    const width = (2 + swell.value) * birth;

    main.setAttribute("stroke-width", Math.max(0, width).toFixed(2));
    showPiece(main, frame, start - behind, ahead + behind);
    [ahead, behind].forEach((length, i) => {
      const end = i ? start - behind : start + ahead;
      // Only the last stretch is wider, and only while the end moves.
      const tail = Math.min(26, length);
      tips[i]?.setAttribute("stroke-width", (width + 1.5 * energy).toFixed(2));
      if (tips[i]) showPiece(tips[i], frame, i ? end : end - tail, tail);
      glows[i]?.setAttribute("stroke-width", (2 + 7 * energy).toFixed(2));
      glows[i]?.setAttribute("opacity", (0.3 * energy * birth).toFixed(3));
      if (glows[i]) showPiece(glows[i], frame, i ? end : end - tail / 2, tail / 2);
    });
  }

  const loop = createLoop((dt) => {
    const before = progress.value;
    progress.step(dt);
    // Both ends meet: the closed line takes the push and settles.
    if (before < 1 && progress.value >= 1) swell.velocity += 34;
    energy += (Math.min(1, Math.abs(progress.speed) * 0.8) - energy) * (1 - Math.exp(-dt * 16));
    stepSpring(swell, 0, 260, 0.34, dt);
    render();
    return !progress.resting || energy > 0.01 || !isSettled(swell, 0, 0.01);
  });

  function go(target: number) {
    wanted = target;
    if (motion.matches) {
      loop.stop();
      progress.set(target);
      energy = 0;
      Object.assign(swell, spring());
      render();
      return;
    }
    const time = target ? drawTime : eraseTime;
    progress.go(target, time * (0.45 + 0.55 * Math.sqrt(Math.abs(target - progress.value))));
    loop.start();
  }

  const sizes = new ResizeObserver(() => {
    // An error line makes the panel taller while the outline is there.
    if (progress.value > 0 || wanted) {
      measure();
      render();
    }
  });
  sizes.observe(panel);

  return {
    /** Draws from the edge next to `target`. A line on its way back turns around. */
    draw(target: HTMLElement) {
      if (wanted === 1) return;
      if (progress.value <= 0) {
        field = target;
        measure();
      }
      go(1);
    },
    erase() {
      if (wanted) go(0);
    },
    destroy() {
      loop.stop();
      sizes.disconnect();
      svg.style.visibility = "";
    },
  };
}
