"use client";

import { cx } from "@/lib/cx";
import styles from "./HeaderStroke.module.css";
import { attachStroke } from "./strokeMotion";

type Variant = "login" | "signup";

/** Stable ref callbacks: React runs the returned cleanup on removal. */
const attach = {
  // Plain and light: a thin line, hardly any emphasis at the tip.
  login: (svg: SVGSVGElement | null) =>
    attachStroke(svg, { width: 1.5, bulge: 0.6, draw: 0.56, erase: 0.44, pulse: 5 }),
  // The main action: wider, a bit slower and with a small light at the tip.
  signup: (svg: SVGSVGElement | null) =>
    attachStroke(svg, { width: 2, bulge: 1.1, draw: 0.64, erase: 0.5, pulse: 9 }),
};

/**
 * Outline that is drawn around a header link on hover. Place it inside the
 * link; it finds the link itself, listens there and never renders again.
 *
 * Optional partners in the same link: `data-stroke-label` leans after the tip,
 * `data-stroke-arrow` answers when the tip passes it.
 */
export function HeaderStroke({ variant }: { variant: Variant }) {
  return (
    <svg
      ref={attach[variant]}
      aria-hidden="true"
      focusable="false"
      fill="none"
      stroke={variant === "login" ? "var(--color-ink)" : "var(--color-accent)"}
      strokeLinecap="round"
      className={cx(styles.stroke, variant === "signup" && styles.bordered)}
    >
      {variant === "signup" && (
        <>
          <path data-glow="" />
          <path data-glow="" />
        </>
      )}
      <path data-line="" />
      <path data-tip="" />
      <path data-tip="" />
      <path data-tip="" />
    </svg>
  );
}
