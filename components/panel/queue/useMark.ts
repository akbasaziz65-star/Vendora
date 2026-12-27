import { useLayoutEffect, useRef } from "react";
import type { RefObject } from "react";
import { prefersReducedMotion } from "@/lib/motion";

/**
 * Follows the chosen row of a review list. The bar at its edge glides over from
 * the last one, and `--way` on the detail tells from which side the next text
 * comes: 1 from below, -1 from above.
 */
export function useMark(
  list: RefObject<HTMLElement | null>,
  detail: RefObject<HTMLElement | null>,
  selected: string | undefined,
) {
  const last = useRef(selected);
  /** Place of the last row, for when it has left the list. */
  const place = useRef(0);

  useLayoutEffect(() => {
    const rows = [...(list.current?.querySelectorAll<HTMLElement>("[data-row]") ?? [])];
    const markOf = (id?: string) =>
      rows.find(({ dataset }) => dataset.row === id)?.querySelector<HTMLElement>("[data-mark]");
    const at = rows.findIndex(({ dataset }) => dataset.row === selected);
    const from = markOf(last.current);
    const to = markOf(selected);
    const same = last.current === selected;

    detail.current?.style.setProperty("--way", at < place.current ? "-1" : "1");
    last.current = selected;
    if (at >= 0) place.current = at;
    if (same || !to || prefersReducedMotion()) return;

    if (!from) {
      to.animate([{ transform: "scaleY(0)" }, { transform: "none" }], {
        duration: 420,
        delay: 240,
        easing: "cubic-bezier(.3,1.3,.5,1)",
        fill: "backwards",
      });
      return;
    }
    const start = from.getBoundingClientRect();
    const end = to.getBoundingClientRect();
    if (!end.height) return;
    const way = start.top + start.height / 2 - (end.top + end.height / 2);
    // On the way it is long enough to touch both rows.
    const stretch = (Math.abs(way) * 0.62 + end.height) / end.height;
    to.animate(
      [
        { transform: `translateY(${way}px) scaleY(${start.height / end.height})`, easing: "cubic-bezier(.4,0,.6,1)" },
        { transform: `translateY(${way * 0.42}px) scaleY(${stretch})`, offset: 0.4, easing: "cubic-bezier(.2,.7,.2,1)" },
        { transform: "none" },
      ],
      { duration: 460 },
    );
  }, [list, detail, selected]);
}
