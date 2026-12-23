import { useLayoutEffect, useRef } from "react";

/**
 * Keeps a pressed heading under the pointer when the content above it closes.
 * Otherwise a tall panel that disappears would pull the heading off the screen.
 *
 * Call the returned function with the pressed element right before the state
 * change. It reads one position before and one after the change; there is no
 * observer and no running measurement. Give the list `overflow-anchor: none`,
 * so the browser does not correct the same shift a second time.
 */
export function useKeepInPlace() {
  const pressed = useRef<{ element: HTMLElement; top: number } | null>(null);

  useLayoutEffect(() => {
    if (!pressed.current) return;
    const { element, top } = pressed.current;
    pressed.current = null;

    const shift = element.getBoundingClientRect().top - top;
    // "instant" overrides the smooth scrolling of the page.
    if (shift) window.scrollBy({ top: shift, behavior: "instant" });
  });

  return (element: HTMLElement) => {
    pressed.current = { element, top: element.getBoundingClientRect().top };
  };
}
