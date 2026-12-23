import { useLayoutEffect, useRef } from "react";
import { useKeepInPlace } from "../shared/useKeepInPlace";
import { createGridMotion, type GridMotion } from "./gridMotion";

/**
 * Connects the grid to gridMotion.ts. Put `list` on the `ul` and call `capture`
 * with the pressed button right before the state changes. React only decides
 * which card is open; it never renders a frame of the movement.
 */
export function useServiceExpansion() {
  const list = useRef<HTMLUListElement>(null);
  const motion = useRef<GridMotion | null>(null);
  const keepInPlace = useKeepInPlace();

  useLayoutEffect(() => {
    if (!list.current) return;
    const grid = createGridMotion(list.current);
    motion.current = grid;
    return () => {
      motion.current = null;
      grid.destroy();
    };
  }, []);

  // useKeepInPlace runs first, so the new places include its scroll correction.
  useLayoutEffect(() => {
    motion.current?.play();
  });

  function capture(button: HTMLButtonElement) {
    // The button is measured before the open card leaves the layout.
    keepInPlace(button);
    motion.current?.capture();
  }

  return { list, capture };
}
