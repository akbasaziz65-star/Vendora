export type Box = { left: number; top: number; width: number; height: number };

/** Is any of it on the screen? */
export const isOnScreen = ({ left, top, width, height }: Box) =>
  width > 0 && height > 0 && left < window.innerWidth && left + width > 0 && top < window.innerHeight && top + height > 0;

/** Place on the screen without the entrances that are still moving it. */
export function restingBox(node: HTMLElement): Box {
  const { left, top, width, height } = node.getBoundingClientRect();
  let x = 0;
  let y = 0;
  for (let at = node.parentElement; at && at.id !== "icerik"; at = at.parentElement) {
    const { transform } = getComputedStyle(at);
    if (transform === "none") continue;
    const { m41, m42 } = new DOMMatrixReadOnly(transform);
    x += m41;
    y += m42;
  }
  return { left: left - x, top: top - y, width, height };
}
