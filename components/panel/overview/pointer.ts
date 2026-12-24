import { clamp } from "@/components/marketing/geometry";

/**
 * Tells where the mouse is over `area`, from -1 to 1 on both axes. Once it has
 * left, `here` is false and both are 0. The box is read once per visit and kept
 * in page coordinates, so a moving mouse never asks for layout. Touch has no
 * hover and is left out.
 */
export function watchPointer(area: HTMLElement, look: (x: number, y: number, here: boolean) => void) {
  const off = new AbortController();
  const { signal } = off;
  let box: { left: number; top: number; width: number; height: number } | undefined;

  function move(event: PointerEvent) {
    if (event.pointerType === "touch") return;
    if (!box) {
      const { left, top, width, height } = area.getBoundingClientRect();
      box = { left: left + window.scrollX, top: top + window.scrollY, width, height };
    }
    look(
      clamp((2 * (event.pageX - box.left)) / box.width - 1, -1, 1),
      clamp((2 * (event.pageY - box.top)) / box.height - 1, -1, 1),
      true,
    );
  }

  function leave() {
    if (!box) return;
    box = undefined;
    look(0, 0, false);
  }

  // The first move also counts as entering: the mouse may have been there
  // before the page came alive.
  area.addEventListener("pointermove", move, { signal });
  area.addEventListener("pointerleave", leave, { signal });
  area.addEventListener("pointercancel", leave, { signal });
  return () => off.abort();
}
