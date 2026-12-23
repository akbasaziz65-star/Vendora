import { order } from "@/components/marketing/service-previews/order";
import { Layer } from "./Layer";
import styles from "./AlertScene.module.css";

/**
 * Three boxes on one row that runs to the lower right. They fall in this
 * order; the last one is sold first.
 */
const boxes = [
  { x: 34, y: 30 },
  { x: 72, y: 49 },
  { x: 110, y: 68 },
];

function Box() {
  return (
    <>
      <path d="M22 0 44 11 22 22 0 11Z" fill="var(--color-card)" />
      <path d="M0 11 22 22V46L0 35Z" fill="var(--color-accent-soft)" />
      <path d="M22 22 44 11V35L22 46Z" fill="var(--color-accent)" />
      {/* Tape over the lid and down the front. */}
      <path d="M29 3.5 37 7.5 15 18.5V28L7 24V14.5Z" fill="var(--color-ink)" stroke="none" opacity=".16" />
    </>
  );
}

/**
 * Stock runs out and the bell answers. Two boxes leave, the gauge falls to the
 * mark, and the bell swings from its hook until the energy is gone. The empty
 * places stay visible, so the last frame tells the same story.
 */
export function AlertScene() {
  return (
    <Layer>
      <g className={styles.shelf}>
        <path d="M56 48 166 103 132 120 22 65Z" fill="var(--color-fill)" />
        <path d="M22 65 132 120v6L22 71Z" fill="var(--color-line)" />
        <path d="M132 120 166 103v6L132 126Z" fill="var(--color-track)" />
        {/* The places of the two boxes that go. */}
        <path d="M94 73 116 84 94 95 72 84ZM132 92 154 103 132 114 110 103Z"
          stroke="var(--color-decor)" strokeWidth="1.5" strokeDasharray="3 4.2" />
      </g>

      {boxes.map(({ x, y }, i) => (
        <g key={x} transform={`translate(${x} ${y})`} style={order(i)}>
          <g className={i ? styles.sold : undefined}>
            <g className={styles.falling}><Box /></g>
          </g>
        </g>
      ))}

      {/* The price of the box that is left. It hangs on a string. */}
      <g transform="translate(37 43)">
        <g className={styles.tag}>
          <path d="M0 0V13" strokeWidth="1.4" />
          <path d="M-10 19 0 9 10 19V40a4 4 0 0 1-4 4H-6a4 4 0 0 1-4-4Z" fill="var(--color-card)" />
          <circle cy="16.5" r="1.5" fill="currentColor" stroke="none" />
          <path d="M-1.6 23.5V38c4.4 0 6.6-2.6 6.6-6.2M-5 30.6 3 26.6M-5 34.4 3 30.4" strokeWidth="1.8" />
        </g>
      </g>

      <g className={styles.gauge}>
        <path d="M36 149H156" stroke="var(--color-track)" strokeWidth="8" />
        <path className={styles.level} d="M36 149H156" pathLength="3" strokeWidth="8" />
        <path d="M84 138.5v5" strokeWidth="2.4" />
      </g>

      {[
        "M203 53A46 46 0 0 0 203 95M285 53A46 46 0 0 1 285 95",
        "M193 48A57 57 0 0 0 193 100M295 48A57 57 0 0 1 295 100",
      ].map((d, i) => (
        <path key={d} d={d} style={order(i)} className={styles.sound} stroke="var(--color-accent)" strokeWidth="2.6" />
      ))}
      <circle className={styles.disc} cx="244" cy="74" r="35" fill="currentColor" stroke="none" />
      <g className={styles.hook} stroke="var(--color-accent)">
        <path d="M238 47h12" strokeWidth="2.6" />
        <g className={styles.clapper}>
          <path d="M244 62V82" strokeWidth="2" />
          <circle cx="244" cy="84" r="4.2" fill="var(--color-accent)" stroke="none" />
        </g>
        <path className={styles.bell} strokeWidth="2.4" fill="var(--color-accent)"
          d="M244 48v7M232.6 77V67a11.4 11.4 0 0 1 22.8 0v10l4 3.4h-30.8Z" />
      </g>
      <g className={styles.badge}>
        <circle cx="272" cy="47" r="12" fill="var(--color-warning)" stroke="var(--color-card)" strokeWidth="3" />
        <path d="M272 41.4v6.4M272 52v.01" stroke="var(--color-warning-ink)" strokeWidth="2.8" />
      </g>
    </Layer>
  );
}
