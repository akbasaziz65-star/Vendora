"use client";

import styles from "./AgentOrbit.module.css";
import { watchOrbit } from "./orbitMotion";
import { flatness, halfPath, roll, satellite, sparkScale, starShape } from "./orbitShape";

const colors = ["var(--color-dark)", "var(--color-accent)", "var(--color-muted)"];

/**
 * The agent at the center of its three jobs. Every kind of work it did this
 * week has a satellite on the path around it: listings, answers and alerts, in
 * that order. A kind without any work has none.
 */
export function AgentOrbit({ counts }: { counts: readonly number[] }) {
  const plane = (half: "back" | "front") => (
    <g data-plane="" transform={`rotate(${roll})`}>
      <path
        data-half={half}
        d={halfPath(half, flatness)}
        pathLength={1}
        fill="none"
        stroke="var(--color-accent)"
        strokeWidth="1.5"
        className={styles[half]}
      />
      {/* The light edge keeps a dark satellite apart from the dark star. */}
      <g stroke="var(--color-card)" strokeWidth="1.4" className={styles.moons}>
        {counts.map(
          (count, i) =>
            count > 0 && (
              <circle key={i} data-moon={i} data-side={half} fill={colors[i]} {...satellite(i, half)} />
            ),
        )}
      </g>
    </g>
  );

  return (
    <svg ref={watchOrbit} aria-hidden="true" viewBox="0 0 96 64" className={styles.scene}>
      <g transform="translate(48 32)">
        <circle r="27" fill="var(--color-accent-soft)" className={styles.glow} />
        <circle r="24" fill="none" stroke="var(--color-accent)" className={styles.pulse} />
        {plane("back")}
        <g className={styles.star}>
          <path data-star="" d={starShape()} fill="var(--color-dark)" />
        </g>
        {plane("front")}
        <g transform="translate(19 -20)">
          <g className={styles.spark}>
            <path data-spark="" d={starShape()} transform={`scale(${sparkScale})`} fill="var(--color-accent)" />
          </g>
        </g>
      </g>
    </svg>
  );
}
