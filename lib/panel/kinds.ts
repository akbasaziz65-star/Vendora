import type { ProductKind } from "./types";

export const productKinds: readonly ProductKind[] = [
  "cup", "cloth", "soap", "board", "candle", "plate", "jar", "basket", "other",
];
export const isKind = (value: unknown): value is ProductKind => productKinds.some((kind) => kind === value);
