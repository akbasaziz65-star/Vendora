/**
 * Tells when a drawing comes onto the screen and when it is gone completely.
 * The first answer comes right away. Scrolling a little back and forth changes
 * nothing: a visit begins when `amount` of the node shows, 0 to 1, and ends
 * when none of it is left.
 */
export function watchVisits(node: Element, amount: number, report: (here: boolean) => void) {
  if (typeof IntersectionObserver === "undefined") {
    report(true);
    return () => undefined;
  }

  let here: boolean | undefined;
  const observer = new IntersectionObserver(
    (entries) => {
      const { isIntersecting, intersectionRatio } = entries[entries.length - 1];
      const partly = isIntersecting && intersectionRatio < amount;
      const next = partly ? (here ?? false) : isIntersecting;
      if (next === here) return;
      here = next;
      report(next);
    },
    { threshold: [0, amount] },
  );
  observer.observe(node);
  return () => observer.disconnect();
}
