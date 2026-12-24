import { clamp, createFrame, shapePaths, showPiece } from "@/components/marketing/geometry";
import { createGlide } from "@/components/marketing/glide";
import { createLoop } from "@/lib/motion";

/** Middle of the line, so its outer edge lies on the edge of the field. */
const inset = 0.75;

/**
 * Ref callback for the search. While the field has the focus an ink line runs
 * around it: out of the end with the magnifying glass, both ways at once, and
 * back into the same end when the focus leaves. A quick change of mind turns it
 * around on the spot. The ring of the focus itself is there at once, this line
 * only stands in for the plain border.
 */
export function watchSearch(root: HTMLElement | null): (() => void) | undefined {
  const field = root?.querySelector<HTMLInputElement>("input");
  const svg = root?.querySelector<SVGSVGElement>("[data-outline]");
  const line = svg?.querySelector("path");
  if (!root || !field || !svg || !line) return undefined;
  const parts = { root, field, svg, line };
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const off = new AbortController();
  const { signal } = off;

  const progress = createGlide();
  let frame = createFrame(100, 48, 24, inset);
  let start = 0;

  function measure() {
    const { offsetWidth: width, offsetHeight: height } = parts.field;
    frame = createFrame(width, height, height / 2, inset);
    shapePaths([parts.line], frame);
    start = frame.nearest({ x: 0, y: height / 2 });
  }

  function render() {
    const drawn = clamp(progress.value);
    parts.svg.style.visibility = drawn > 0.001 ? "visible" : "";
    showPiece(parts.line, frame, start - (drawn * frame.length) / 2, drawn * frame.length);
  }

  const loop = createLoop((dt) => {
    progress.step(dt);
    render();
    return !progress.resting;
  });

  function go(target: number, seconds: number) {
    if (motion.matches) {
      // The border from globals.css is all it needs.
      delete parts.root.dataset.drawn;
      loop.stop();
      progress.set(0);
      render();
      return;
    }
    parts.root.dataset.drawn = "";
    if (progress.value <= 0) measure();
    progress.go(target, seconds * (0.4 + 0.6 * Math.abs(target - progress.value)));
    loop.start();
  }

  const draw = () => go(1, 0.72);
  field.addEventListener("focus", draw, { signal });
  field.addEventListener("blur", () => go(0, 0.42), { signal });
  // Somebody may have been faster than this script.
  if (document.activeElement === field) draw();

  const sizes =
    typeof ResizeObserver === "undefined"
      ? undefined
      : new ResizeObserver(() => {
          if (progress.value <= 0) return;
          measure();
          render();
        });
  sizes?.observe(field);

  return () => {
    off.abort();
    loop.stop();
    sizes?.disconnect();
    delete root.dataset.drawn;
    svg.style.visibility = "";
  };
}
