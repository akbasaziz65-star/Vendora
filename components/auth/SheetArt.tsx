import type { ReactNode } from "react";

/**
 * Markup of an elastic sheet, see elasticSheet.ts. The surface takes the text
 * color. Children are drawn on it and never reach over its edge.
 */
export function SheetArt({
  id,
  className,
  backClass,
  children,
}: {
  id: string;
  className?: string;
  /** Color of the narrow side behind the surface. */
  backClass: string;
  children?: ReactNode;
}) {
  return (
    <svg aria-hidden="true" data-sheet-art={id} className={className}>
      <clipPath id={id}>
        <path data-sheet="" />
      </clipPath>
      <path data-sheet="" data-back="" className={backClass} />
      <path data-sheet="" className="fill-current" />
      <g clipPath={`url(#${id})`}>
        {children}
        <path
          data-rim=""
          pathLength="1"
          fill="none"
          strokeWidth="9"
          className="stroke-accent"
        />
      </g>
    </svg>
  );
}
