import { useLayoutEffect, useRef } from "react";
import { prefersReducedMotion } from "@/lib/motion";

/**
 * For a list that loses or gains rows: those that stay glide to their new place,
 * new ones fade in. Every row needs `data-row`. Put the returned ref on the list.
 */
export function useGlide<T extends HTMLElement>(rows: readonly string[]) {
  const list = useRef<T>(null);
  const places = useRef<Map<string, { x: number; y: number }>>(undefined);
  const key = rows.join();

  useLayoutEffect(() => {
    const before = places.current;
    const now = new Map<string, { x: number; y: number }>();
    const still = prefersReducedMotion();
    for (const node of list.current?.querySelectorAll<HTMLElement>("[data-row]") ?? []) {
      const id = node.dataset.row!;
      const place = { x: node.offsetLeft, y: node.offsetTop };
      now.set(id, place);
      if (!before || still) continue;
      const last = before.get(id);
      const timing = { duration: 380, easing: "cubic-bezier(.2,.7,.2,1)" };
      if (!last) node.animate([{ opacity: 0, transform: "translateY(12px)" }, { opacity: 1, transform: "none" }], timing);
      else if (last.x !== place.x || last.y !== place.y)
        node.animate([{ transform: `translate(${last.x - place.x}px, ${last.y - place.y}px)` }, { transform: "none" }], timing);
    }
    places.current = now;
  }, [key]);

  return list;
}
