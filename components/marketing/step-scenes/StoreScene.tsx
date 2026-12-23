import { ProductIllustration } from "@/components/product-pages/how-it-works/ProductIllustration";
import { SymbolShapes } from "../artParts";
import { order } from "../service-previews/order";
import styles from "./StoreScene.module.css";

/** Five strips that get wider toward the street, each with its own valance. */
const strips = Array.from({ length: 5 }, (_, i) => {
  const top = (26 + i * 23.2).toFixed(1);
  const topEnd = (49.2 + i * 23.2).toFixed(1);
  const low = (16 + i * 27.2).toFixed(1);
  const lowEnd = (43.2 + i * 27.2).toFixed(1);
  return {
    slope: `M${top} 56H${topEnd}L${lowEnd} 82H${low}Z`,
    valance: `M${low} 82h27.2v3a13.6 10 0 0 1-27.2 0Z`,
    fill: i % 2 ? "var(--color-card)" : "var(--color-accent)",
  };
});

const cable = "M138 122H148C178 122 198 100 232 100H246";

/**
 * A shop opens its awning and is wired to Vendora. The two parts of the
 * symbol click together when the data has arrived. There is no status text on
 * purpose: this is a drawing, no account is being connected.
 */
export function StoreScene() {
  return (
    <svg viewBox="0 0 320 176" fill="none" stroke="currentColor" strokeWidth="2.2"
      strokeLinecap="round" strokeLinejoin="round" className={styles.scene}>
      <clipPath id="steps-window"><rect x="80" y="100" width="54" height="32" rx="3" /></clipPath>
      <ellipse className={styles.ground} cx="84" cy="150.5" rx="80" ry="5" fill="var(--color-line)" stroke="none" />

      <g className={styles.near}>
        <g className={styles.plant}>
          <path className={styles.leaf} d="M11 136C10 126 6 120 1 118C1 127 4 134 11 136Z" fill="var(--color-success)" strokeWidth="1.8" />
          <path className={styles.leaf} d="M11 136C11 125 14 117 21 114C22 124 18 133 11 136Z" fill="var(--color-success)" strokeWidth="1.8" />
          <path d="M3 136H19L17 150H5Z" fill="var(--color-warning)" strokeWidth="1.8" />
        </g>

        <g className={styles.shop}>
          <rect x="24" y="60" width="120" height="90" rx="4" fill="var(--color-card)" />

          <path d="M34 150V101a3 3 0 0 1 3-3H63a3 3 0 0 1 3 3V150Z" fill="var(--color-dark)" />
          <g className={styles.door}>
            <path d="M34 150V101a3 3 0 0 1 3-3H63a3 3 0 0 1 3 3V150Z" fill="var(--color-info)" />
            <path d="M41 106H59V124H41Z" fill="var(--color-card)" strokeWidth="1.8" />
            <path d="M59 131V136" />
          </g>

          <g className={styles.window}>
            <rect x="80" y="100" width="54" height="32" rx="3" fill="var(--color-accent-soft)" stroke="none" />
            <g clipPath="url(#steps-window)">
              <g className={styles.goods}>
                <ProductIllustration x="87" y="101" width="36" height="31.5" stroke="none" />
              </g>
              <path className={styles.gleam} d="M124 96H132L118 136H110Z" fill="var(--color-card)" stroke="none" />
            </g>
            <rect x="80" y="100" width="54" height="32" rx="3" />
            <path d="M77 136H137" />
          </g>

          <g className={styles.sign}>
            <path d="M64 50V42M104 50V42" />
            <rect x="54" y="24" width="60" height="19" rx="6" fill="var(--color-ink)" stroke="none" />
            <circle cx="66" cy="33.5" r="3.6" fill="var(--color-accent)" stroke="none" />
            <path d="M75 33.5H102" stroke="var(--color-card)" strokeWidth="2.6" />
          </g>

          {strips.map(({ slope, valance, fill }, i) => (
            <g key={slope} style={order(i)} className={styles.strip}>
              <path className={styles.valance} d={valance} fill={fill} />
              <path d={slope} fill={fill} />
            </g>
          ))}
          <path className={styles.roof} d="M22 50H146V56H22Z" fill="var(--color-ink)" />
        </g>
      </g>

      <g className={styles.between}>
        <path className={styles.cable} pathLength="1" d={cable} stroke="var(--color-accent)" strokeWidth="3" />
        {[0, 1, 2].map((i) => (
          <circle key={i} style={order(i)} className={styles.packet} cx="148" cy="122" r="4.2"
            fill="var(--color-ink)" stroke="var(--color-card)" strokeWidth="1.6" />
        ))}
        <circle className={styles.socket} cx="146" cy="122" r="4.5" fill="var(--color-card)" />
      </g>

      <g className={styles.far}>
        <ellipse className={styles.under} cx="260" cy="150.5" rx="24" ry="3.6" fill="var(--color-line)" stroke="none" />
        <g className={styles.hub}>
          <rect className={styles.ripple} x="232" y="72" width="56" height="56" rx="15" stroke="var(--color-accent)" strokeWidth="2.6" />
          <g className={styles.gulp}>
            <rect x="232" y="72" width="56" height="56" rx="15" fill="var(--color-ink)" stroke="none" />
            <g transform="translate(244.4 85.7) scale(1.3)">
              <SymbolShapes body="white" bodyClass={styles.half} tipClass={styles.tip} />
            </g>
          </g>
        </g>
      </g>
    </svg>
  );
}
