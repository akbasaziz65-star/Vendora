import type { CSSProperties } from "react";

/** Place in a sequence. The styles turn `--i` into a delay. */
export const order = (index: number) => ({ "--i": index }) as CSSProperties;
