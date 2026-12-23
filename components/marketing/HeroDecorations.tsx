import { cx } from "@/lib/cx";
import styles from "./Hero.module.css";

/** Thin lines and two pale surfaces behind the cards. */
export function HeroDecorations() {
  return (
    <>
      <svg
        aria-hidden="true"
        viewBox="0 0 940 300"
        preserveAspectRatio="none"
        fill="none"
        className={styles.orbits}
      >
        {/* The lead joins the lower left of the ellipse. Follow its long arc
            to the right, then branch into the return arc and the tail. */}
        <path
          d="M0 0C0 140 80 240 300 290"
          pathLength="1"
          className="stroke-decor/35"
        />
        <path
          d="M300 290A470 150 0 1 1 940 150"
          pathLength="1"
          className="stroke-line"
        />
        <path
          d="M940 150A470 150 0 0 1 300 290"
          pathLength="1"
          className="stroke-line"
        />
        <path
          d="M940 150C940 230 880 300 700 310"
          pathLength="1"
          className="stroke-decor/35"
        />
      </svg>
      <div aria-hidden="true" className={styles.wings}>
        {["left", "right"].map((side) => (
          <span key={side} className={cx(styles.backdrop, "rounded-md bg-track")} />
        ))}
      </div>
    </>
  );
}

const ringId = "hero-seal-ring";

/**
 * The slogan around a star. The corner note says the same in plain text, so
 * this one is hidden from screen readers.
 */
export function HeroSeal({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 120 120"
      className={cx(
        "pointer-events-none size-30 animate-fade-in fill-ink",
        className,
      )}
    >
      <path d="M60 46.75C61.4 56 64 58.6 73.25 60 64 61.4 61.4 64 60 73.25 58.6 64 56 61.4 46.75 60 56 58.6 58.6 56 60 46.75z" />
      <g className={styles.ring}>
        {/* A circle of radius 46 that starts at the lower left. Each phrase is
            centered on its own half, so no exact text width is needed. */}
        <path
          id={ringId}
          fill="none"
          d="M23.75 88.32A46 46 0 1 1 96.25 31.68A46 46 0 1 1 23.75 88.32"
        />
        <g
          fontSize="11"
          letterSpacing="3"
          textAnchor="middle"
          className="font-medium"
        >
          <text>
            <textPath href={`#${ringId}`} startOffset="25%">
              DAHA ÇOK ZAMAN
            </textPath>
          </text>
          <text>
            <textPath href={`#${ringId}`} startOffset="75%">
              DAHA AZ KAOS
            </textPath>
          </text>
        </g>
        <circle cx="102.4" cy="33.6" r="1.5" />
        <circle cx="26.4" cy="97" r="1.5" />
      </g>
    </svg>
  );
}
