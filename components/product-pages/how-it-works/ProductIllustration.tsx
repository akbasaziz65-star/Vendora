import type { ComponentPropsWithoutRef } from "react";

/** Original drawing of a ceramic mug, the product in the examples. */
export function ProductIllustration(
  props: Omit<ComponentPropsWithoutRef<"svg">, "children">,
) {
  return (
    <svg aria-hidden="true" viewBox="0 0 160 140" fill="none" {...props}>
      <ellipse cx="76" cy="124" rx="56" ry="6" className="fill-info" />
      <path
        d="M108 58h9a17 17 0 0 1 0 34h-11"
        strokeWidth="10"
        strokeLinecap="round"
        className="stroke-warning-ink"
      />
      <path
        d="M34 42h78v56a24 24 0 0 1-24 24H58a24 24 0 0 1-24-24z"
        className="fill-warning"
      />
      {/* Glazed upper half with an uneven lower edge. */}
      <path
        d="M34 42h78v27c-8 7-15 7-22 1s-15-5-22 2-15 6-21 0-9-5-13-1z"
        className="fill-ink"
      />
      <ellipse cx="73" cy="42" rx="39" ry="8" className="fill-dark" />
      <ellipse cx="73" cy="43" rx="31" ry="5" className="fill-warning-ink" />
      <path
        d="M46 84v14a12 12 0 0 0 7 11"
        strokeWidth="4"
        strokeLinecap="round"
        className="stroke-card"
      />
      <path
        data-steam=""
        d="M62 24c-5-5 5-8 0-14M84 24c-5-5 5-8 0-14"
        strokeWidth="3"
        strokeLinecap="round"
        className="stroke-decor"
      />
    </svg>
  );
}
