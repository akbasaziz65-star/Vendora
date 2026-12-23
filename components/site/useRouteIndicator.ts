import { useLayoutEffect, useRef } from "react";
import { slideIndicator } from "@/components/ui/SlidingIndicator";

/**
 * Slides the indicator from the link of the last page to that of the new one.
 * Put the returned ref on the list of links. It only moves when the list
 * outlives the route change (shared layout) and both pages are in it.
 */
export function useRouteIndicator(pathname: string) {
  const list = useRef<HTMLUListElement>(null);
  const previousPathname = useRef(pathname);

  useLayoutEffect(() => {
    const last = previousPathname.current;
    if (last === pathname) return;
    previousPathname.current = pathname;

    const links = [...(list.current?.querySelectorAll("a") ?? [])];
    const from = links.find((link) => link.getAttribute("href") === last);
    const to = links.find((link) => link.getAttribute("href") === pathname);
    if (from && to) slideIndicator(from, to);
  }, [pathname]);

  return list;
}
