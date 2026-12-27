"use client";

import { watchFocusLine } from "./focusLine";

/**
 * Draws the ink edge of a text field from the spot that was pressed, and takes
 * it back when the focus leaves. Put it last into a `relative` block with
 * fields. The focus ring itself is there at once, as everywhere.
 */
export function FocusLine() {
  return (
    <svg aria-hidden="true" ref={watchFocusLine} fill="none" className="pointer-events-none invisible absolute inset-0 size-full overflow-visible text-ink">
      <path stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}
