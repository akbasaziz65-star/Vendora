import type { CSSProperties } from "react";
import { cx } from "@/lib/cx";
import { sampleSales } from "../heroData";
import { Odometer } from "./Odometer";
import styles from "./ReportScene.module.css";
import { order } from "./order";

const { week } = sampleSales;
const base = 118;
const column = 48; /* one seventh of the drawing, as wide as a day below it */
const top = (height: number) => base - height * 0.92;
/** The line floats 9 units above the bars. */
const points = week.map(({ height }, i) => ({ x: column * (i + 0.5), y: top(height) - 9 }));
const peak = week.findIndex((day) => day.highlight);

const trace = points
  .map(({ x, y }, i) => {
    if (i === 0) return `M${x} ${y.toFixed(1)}`;
    const middle = x - column / 2;
    return `C${middle} ${points[i - 1].y.toFixed(1)} ${middle} ${y.toFixed(1)} ${x} ${y.toFixed(1)}`;
  })
  .join("");

/**
 * When the tip of the line passes each day, as a part of its running time.
 * Lengths are added up along the curve; the arc cosine undoes the sine
 * shaped easing of the animation.
 */
const passes = (() => {
  const lengths = [0];
  for (let i = 1; i < points.length; i++) {
    let [px, py] = [points[i - 1].x, points[i - 1].y];
    let length = 0;
    for (let step = 1; step <= 24; step++) {
      const t = step / 24;
      const x = points[i - 1].x + column * (1.5 * t * (1 - t) + t ** 3);
      const y = points[i - 1].y + (points[i].y - points[i - 1].y) * t * t * (3 - 2 * t);
      length += Math.sqrt((x - px) ** 2 + (y - py) ** 2);
      [px, py] = [x, y];
    }
    lengths.push(lengths[i - 1] + length);
  }
  const total = lengths[lengths.length - 1];
  return lengths.map((length) =>
    Number((Math.acos(1 - (2 * length) / total) / Math.PI).toFixed(3)),
  );
})();

const timing = (i: number) => ({ ...order(i), "--pass": passes[i] }) as CSSProperties;

/** Same family as the sales card of the hero. All figures are samples. */
export function ReportScene() {
  return (
    <div className={styles.scene} style={{ "--peak": passes[peak] } as CSSProperties}>
      <div className={styles.top}>
        <div>
          <div className={styles.caption}>Bu haftaki satış</div>
          <div className={styles.sales}>₺&nbsp;<Odometer value="184.250" /></div>
        </div>
        <div className={styles.slip}>
          <span>Haftanın zirvesi</span>
          <strong>Cumartesi</strong>
        </div>
      </div>

      <div className={styles.chart}>
        <svg viewBox="0 0 336 122" fill="none">
          {[26, 72, base].map((y, i) => (
            <path key={y} d={`M0 ${y}H336`} style={order(i)} className={styles.guide} />
          ))}
          {week.map(({ day, height, highlight }, i) => (
            <rect key={day} x={points[i].x - 13} y={top(height)} width="26" height={base - top(height)} rx="7"
              style={timing(i)} className={cx(styles.bar, highlight && styles.best)} />
          ))}
          <path d={trace} pathLength="1" className={styles.trace} />
          <g transform={`translate(${points[peak].x} ${points[peak].y})`}>
            <circle r="5" className={styles.ripple} />
            <circle r="4.5" className={styles.peak} />
          </g>
          <circle r="3.5" className={styles.tip} style={{ offsetPath: `path("${trace}")` }} />
        </svg>
        <div className={styles.days}>
          {week.map(({ day }, i) => (
            <span key={day} style={order(i)}><span className={cx(i === peak && styles.bestDay)}>{day}</span></span>
          ))}
        </div>
      </div>
    </div>
  );
}
