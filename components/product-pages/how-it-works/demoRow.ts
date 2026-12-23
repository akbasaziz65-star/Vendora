import type { CSSProperties } from "react";

/**
 * Marks a row of a preview: `<li {...row(2)}>`. Rows rise in this order when
 * the step opens. Give a small mark inside the row `data-settle` to let it
 * land just after. The styles are in StepDemo.module.css.
 */
export function row(order: number) {
  return { "data-row": "", style: { "--row": order } as CSSProperties };
}
