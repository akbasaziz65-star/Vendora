import type { CSSProperties } from "react";

/** Inline style that delays the `animate-*` class of an element, in ms. */
export function enterDelay(ms: number): CSSProperties {
  return { "--enter-delay": `${ms}ms` } as CSSProperties;
}
