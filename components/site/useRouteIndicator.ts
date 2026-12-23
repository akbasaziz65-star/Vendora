import { useLayoutEffect, useRef } from "react";
import { showIndicator, slideIndicator } from "@/components/ui/SlidingIndicator";

/**
 * Slides the indicator from the link of the last page to that of the new one.
 * Coming from a page that is not in the list it opens in its place. Put the
 * returned ref on the list of links. It only moves when the list outlives the
 * route change (shared layout).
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
    // Under the pointer the link is dark already, see liquidLens.ts.
    else if (to && !to.matches(":hover")) showIndicator(to);
  }, [pathname]);

  return list;
}
