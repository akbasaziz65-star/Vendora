/**
 * Seconds until the CSS entrance of a node sets in. 0 when it already runs, is
 * over or does not exist. A scene that a script starts waits this long, so it
 * does not play while the card around it is still invisible.
 */
export function untilEntrance(node: Element | null | undefined) {
  const entrance = node?.getAnimations()[0];
  const delay = Number(entrance?.effect?.getTiming().delay ?? 0);
  return Math.max(0, delay - Number(entrance?.currentTime ?? 0)) / 1000;
}
