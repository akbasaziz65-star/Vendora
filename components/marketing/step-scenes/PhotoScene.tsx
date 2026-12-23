import { ProductIllustration } from "@/components/product-pages/how-it-works/ProductIllustration";
import { starPath } from "../artParts";
import { order } from "../service-previews/order";
import styles from "./PhotoScene.module.css";

/** Corners of the viewfinder and the side each of them comes from. */
const corners = [
  { d: "M104 58V51q0-5 5-5h7", from: styles.upperLeft },
  { d: "M188 46h7q5 0 5 5v7", from: styles.upperRight },
  { d: "M200 112v7q0 5-5 5h-7", from: styles.lowerRight },
  { d: "M116 124h-7q-5 0-5-5v-7", from: styles.lowerLeft },
];

/**
 * A print drops onto an older one, the cup settles in the picture and the
 * agent looks at it. The scan and the light on the rim of the cup run down
 * together. It is the same cup as in the shop window and in the draft.
 */
export function PhotoScene() {
  return (
    <svg viewBox="0 0 320 176" fill="none" stroke="currentColor" strokeWidth="2.2"
      strokeLinecap="round" strokeLinejoin="round" className={styles.scene}>
      <g className={styles.rearDepth}>
        <g className={styles.rear}>
          <g className={styles.nudge}>
            <g transform="rotate(7 160 94)">
              <rect x="94" y="34" width="132" height="118" rx="9" fill="var(--color-card)" />
              <rect x="103" y="43" width="114" height="86" rx="5" fill="var(--color-info)" stroke="none" />
            </g>
          </g>
        </g>
      </g>

      <g className={styles.printDepth}>
        <g transform="rotate(-5 152 92)">
          <rect className={styles.shadow} x="84" y="36" width="136" height="121" rx="10" fill="var(--color-ink)" stroke="none" />
        </g>
        <g className={styles.print}>
          <g transform="rotate(-5 152 92)">
            <rect x="84" y="32" width="136" height="120" rx="10" fill="var(--color-card)" />
            <rect x="93" y="41" width="118" height="88" rx="5" fill="var(--color-accent-soft)" stroke="none" />
            <path d="M93 105H211V124a5 5 0 0 1-5 5H98a5 5 0 0 1-5-5Z" fill="var(--color-info)" stroke="none" />
            <path d="M100 141H136" stroke="var(--color-line)" strokeWidth="6" />

            <g className={styles.mugDepth}>
              <g className={styles.mug}>
                <ProductIllustration x="106" y="36" width="100" height="87.5" stroke="none" />
                {/* Light that runs down both sides and the handle. */}
                <g transform="translate(106 36) scale(.625)" stroke="var(--color-accent)" strokeWidth="6" strokeLinecap="butt">
                  <path className={styles.rim} pathLength="1" d="M73 33C52 33 34 37 34 42V98a24 24 0 0 0 24 24H73" />
                  <path className={styles.rim} pathLength="1" d="M73 33C94 33 112 37 112 42V98a24 24 0 0 1-24 24H73" />
                  <path className={`${styles.rim} ${styles.handle}`} pathLength="1" d="M113 53h4a22 22 0 0 1 0 44h-7" />
                </g>
              </g>
            </g>

            <g className={styles.scan}>
              <rect className={styles.trail} x="96" y="42" width="112" height="16" fill="var(--color-accent)" stroke="none" />
              <path d="M97 58H207" stroke="var(--color-accent)" strokeWidth="2.8" />
            </g>
            <g className={styles.finder}>
              {corners.map(({ d, from }, i) => (
                <path key={d} style={order(i)} className={`${styles.corner} ${from}`} pathLength="1" d={d}
                  stroke="var(--color-info-ink)" strokeWidth="2.6" />
              ))}
            </g>
            <rect className={styles.flash} x="93" y="41" width="118" height="88" rx="5" fill="var(--color-card)" stroke="none" />
          </g>
        </g>
      </g>

      <g className={styles.starDepth}>
        <g transform="translate(252 60)">
          <path className={styles.star} d={starPath} fill="currentColor" stroke="none" />
        </g>
        <g transform="translate(274 85) scale(.5)">
          <path className={`${styles.star} ${styles.small}`} d={starPath} fill="var(--color-accent)" stroke="none" />
        </g>
      </g>
    </svg>
  );
}
