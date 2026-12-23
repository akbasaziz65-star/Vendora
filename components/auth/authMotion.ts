import { attachCrossing } from "./crossing";
import { attachFields } from "./fieldMotion";
import { attachLook } from "./lookMotion";

/** All movement of the account pages, for the element that both share. */
export function attachAuthMotion(shell: HTMLDivElement) {
  const stops = [attachCrossing(shell), attachFields(shell), attachLook(shell)];
  return () => {
    for (const stop of stops) stop();
  };
}
