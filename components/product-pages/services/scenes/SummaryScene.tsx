import { starPath } from "@/components/marketing/artParts";
import { order } from "@/components/marketing/service-previews/order";
import { cx } from "@/lib/cx";
import { Layer } from "./Layer";
import styles from "./SummaryScene.module.css";

/** Seven days as shapes. The heights are drawn, not measured. */
const heights = [26, 40, 31, 50, 37, 68, 45];
const highest = heights.indexOf(Math.max(...heights));
const ground = 122;
const barX = (index: number) => 46 + 19 * index;

/** Ends of the five lines of the note. */
const items = [272, 259, 276, 252, 266];

/**
 * The agent reads the week and writes it down. A light passes over the bars,
 * stops at the highest one, and from there a line leads to the first of five
 * sentences on the note that comes out from behind the chart.
 */
export function SummaryScene() {
  const peak = { x: barX(highest) + 6, y: ground - heights[highest] };

  return (
    <>
      <Layer className={styles.note}>
        <g transform="rotate(4 233 88)">
          <rect x="176" y="32" width="114" height="112" rx="14" fill="currentColor" stroke="none" />
          {items.map((end, i) => (
            <g key={end} style={order(i)}>
              <circle className={styles.bullet} cx="209" cy={53 + 17.5 * i} r="3.4" stroke="none"
                fill={i ? "var(--color-on-dark-muted)" : "var(--color-accent)"} />
              <path className={cx(styles.item, i === 0 && styles.first)}
                d={`M219 ${53 + 17.5 * i}H${end}`} pathLength="1" />
            </g>
          ))}
        </g>
      </Layer>

      <Layer className={styles.board}>
        <rect x="28" y="20" width="166" height="126" rx="15" fill="var(--color-card)" />
        <path d="M44 37h38" strokeWidth="4.6" />
        <rect className={styles.light} x={barX(highest) - 5} y="50" width="22" height="76" rx="8"
          fill="var(--color-info)" stroke="none" />
        <path d={`M43 ${ground + 1.5}h136`} stroke="var(--color-line)" />
        {heights.map((height, i) => (
          <g key={i} style={order(i)} className={styles.glance}>
            <rect
              x={barX(i)}
              y={ground - height}
              width="12"
              height={height}
              rx="4"
              stroke="none"
              className={cx(styles.bar, i === highest && styles.highest)}
            />
          </g>
        ))}
      </Layer>

      <Layer>
        <path className={styles.link} pathLength="1" stroke="var(--color-accent)" strokeWidth="2.6"
          d={`M${peak.x + 9} ${peak.y - 13}C${peak.x + 26} ${peak.y - 24} 184 34 206 49`} />
        <g transform={`translate(${peak.x} ${peak.y - 12}) scale(.56)`}>
          <path className={styles.star} d={starPath} fill="var(--color-accent)" strokeWidth="3" />
        </g>
      </Layer>
    </>
  );
}
