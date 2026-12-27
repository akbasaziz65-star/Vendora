import { boxIn, clamp, createFrame, shapePaths, showPiece } from "@/components/marketing/geometry";
import { createGlide } from "@/components/marketing/glide";
import { createLoop } from "@/lib/motion";

/** Middle of the line, so its outer edge lies on the edge of the field. */
const inset = 0.75;
const radius = 14;

type Field = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;
const isField = (target: EventTarget | null): target is Field =>
  target instanceof HTMLTextAreaElement ||
  target instanceof HTMLSelectElement ||
  (target instanceof HTMLInputElement && !["checkbox", "radio", "file"].includes(target.type));

const wrong = (field?: Field) => field?.getAttribute("aria-invalid") === "true";

/**
 * Ref callback for FocusLine. The line lives only while it moves: once the
 * outline is closed, the border of the field takes over and nothing is measured
 * any more. A field with an error keeps its own red border.
 */
export function watchFocusLine(svg: SVGSVGElement | null): (() => void) | undefined {
  const root = svg?.parentElement;
  const line = svg?.querySelector("path");
  if (!svg || !root || !line) return undefined;
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const off = new AbortController();
  const { signal } = off;

  const progress = createGlide();
  let field: Field | undefined;
  let frame = createFrame(100, 50, radius, inset);
  let start = 0;
  let pressed: { x: number; y: number } | undefined;

  function hide() {
    svg!.style.visibility = "";
    field?.style.removeProperty("border-color");
  }

  const loop = createLoop((dt) => {
    progress.step(dt);
    const drawn = clamp(progress.value);
    showPiece(line!, frame, start - (drawn * frame.length) / 2, drawn * frame.length);
    // An error that comes in the meantime shows its red border at once.
    if (wrong(field)) progress.set(progress.value);
    else if (!progress.resting) return true;
    hide();
    return false;
  });

  function place(next: Field) {
    const { left, top, width, height } = boxIn(root!, next);
    frame = createFrame(width, height, radius, inset);
    shapePaths([line!], frame);
    line!.setAttribute("transform", `translate(${left} ${top})`);
    const box = pressed && next.getBoundingClientRect();
    start = frame.nearest(box ? { x: pressed!.x - box.left, y: pressed!.y - box.top } : { x: 0, y: height / 2 });
    field = next;
  }

  function enter({ target }: FocusEvent) {
    if (!isField(target) || motion.matches) return;
    if (!target.matches(":focus-visible") || wrong(target)) return;
    if (field !== target || progress.resting) {
      hide();
      place(target);
      progress.set(0);
    }
    // Until the line is closed the border waits underneath.
    target.style.borderColor = "var(--color-line)";
    svg!.style.visibility = "visible";
    progress.go(1, 0.56);
    loop.start();
  }

  function leave({ target }: FocusEvent) {
    if (target !== field || !field || motion.matches) return;
    field.style.removeProperty("border-color");
    if (wrong(field)) return;
    if (progress.resting) {
      // The field may have grown or moved since it was entered.
      place(field);
      progress.set(1);
    }
    svg!.style.visibility = "visible";
    progress.go(0, 0.34);
    loop.start();
  }

  root.addEventListener("focusin", enter, { signal });
  root.addEventListener("focusout", leave, { signal });
  root.addEventListener("pointerdown", ({ clientX: x, clientY: y }) => (pressed = { x, y }), { signal });
  root.addEventListener("keydown", () => (pressed = undefined), { signal });

  return () => {
    off.abort();
    loop.stop();
    hide();
  };
}
