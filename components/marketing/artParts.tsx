/** Four points like the star in the seal of the hero, 26.5 units wide. */
export const starPath =
  "M0-13.25C1.4-4 4-1.4 13.25 0 4 1.4 1.4 4 0 13.25-1.4 4-4 1.4-13.25 0-4-1.4-1.4-4 0-13.25Z";

/**
 * The Vendora symbol as two shapes for use inside a drawing, 24 by 22 units.
 * On a page use Logo.
 */
export function SymbolShapes({
  body,
  bodyClass,
  tipClass,
}: {
  /** Color of the large part. The tip is always accent. */
  body: "white" | "ink";
  bodyClass?: string;
  tipClass?: string;
}) {
  return (
    <>
      <path
        d="M1.84 4.5h6.89L12 13l5-13h7l-9 22H9z"
        fill={`var(--color-${body})`}
        stroke="none"
        className={bodyClass}
      />
      <path
        d="M0 0h7l1.92 5H2.05z"
        fill="var(--color-accent)"
        stroke="none"
        className={tipClass}
      />
    </>
  );
}
