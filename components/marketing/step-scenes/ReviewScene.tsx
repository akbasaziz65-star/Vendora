import { ProductIllustration } from "@/components/product-pages/how-it-works/ProductIllustration";
import { order } from "../service-previews/order";
import styles from "./ReviewScene.module.css";

/** Lines of the draft: the empty place first, the written text over it. */
const lines = [
  { x: 134, y: 42, width: 58, height: 8, tone: "var(--color-ink)" },
  { x: 134, y: 57, width: 42, height: 6, tone: "var(--color-decor)" },
  { x: 134, y: 70, width: 50, height: 6, tone: "var(--color-decor)" },
  { x: 78, y: 95, width: 112, height: 6, tone: "var(--color-decor)" },
  { x: 78, y: 108, width: 96, height: 6, tone: "var(--color-decor)" },
  { x: 78, y: 121, width: 70, height: 6, tone: "var(--color-decor)" },
];

/**
 * The agent fills in the sheet, the seller stamps it. The hand that presses is
 * labelled "Sen", because nothing goes out without the seller.
 */
export function ReviewScene() {
  return (
    <>
      <svg viewBox="0 0 320 176" fill="none" stroke="currentColor" strokeWidth="2.2"
        strokeLinecap="round" strokeLinejoin="round" className={styles.scene}>
        <g className={styles.copyDepth}>
          <g className={styles.copyHit}>
            <g className={styles.copy}>
              <rect x="70" y="26" width="140" height="130" rx="10" transform="rotate(5 140 91)" fill="var(--color-accent-soft)" />
            </g>
          </g>
        </g>

        <g className={styles.sheetDepth}>
          <g className={styles.sheet}>
            <g transform="rotate(-3 134 90)">
              <rect x="64" y="24" width="140" height="132" rx="10" fill="var(--color-card)" />
              <rect x="78" y="38" width="46" height="46" rx="8" fill="var(--color-fill)" stroke="none" />
              <g className={styles.thumb}>
                <rect x="78" y="38" width="46" height="46" rx="8" fill="var(--color-info)" stroke="none" />
                <ProductIllustration x="82" y="43" width="39" height="34" stroke="none" />
              </g>
              {lines.map(({ x, y, width, height, tone }, i) => (
                <g key={y} stroke="none">
                  <rect x={x} y={y} width={width} height={height} rx={height / 2} fill="var(--color-fill)" />
                  <rect x={x} y={y} width={width} height={height} rx={height / 2} fill={tone}
                    className={styles.line} style={order(i)} />
                </g>
              ))}
              <g stroke="none" fill="var(--color-info)">
                <rect className={styles.tag} style={order(0)} x="78" y="136" width="26" height="10" rx="5" />
                <rect className={styles.tag} style={order(1)} x="108" y="136" width="36" height="10" rx="5" />
              </g>
            </g>
          </g>
        </g>

        <g className={styles.stampDepth}>
          <g transform="translate(204 126)">
            <circle className={styles.ripple} r="26" stroke="var(--color-success-ink)" strokeWidth="2" />
            <g className={styles.stamp}>
              {/* Round dots on the edge make the teeth of the seal. */}
              <g fill="var(--color-card)" stroke="var(--color-card)" strokeWidth="12">
                <circle r="23" pathLength="18" strokeDasharray="0 1" />
              </g>
              <g fill="var(--color-success)" stroke="var(--color-success)" strokeWidth="6">
                <circle r="23" pathLength="18" strokeDasharray="0 1" />
              </g>
              <path className={styles.check} pathLength="1" d="M-10 .5L-3 7.5L10.5-7" stroke="var(--color-success-ink)" strokeWidth="4" />
            </g>
          </g>
        </g>
      </svg>

      {/* HTML instead of SVG text: the label keeps 11px on every screen. */}
      <span className={styles.seller}>
        <span className={styles.hand}>
          <svg viewBox="0 0 24 24" fill="var(--color-ink)" stroke="var(--color-card)" strokeWidth="2" strokeLinejoin="round">
            <path d="M3 3 20 10.5 12.5 13 9.5 20.5Z" />
          </svg>
          <span className={styles.name}>Sen</span>
        </span>
      </span>
    </>
  );
}
