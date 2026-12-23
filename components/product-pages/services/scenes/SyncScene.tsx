import { order } from "@/components/marketing/service-previews/order";
import { Layer } from "./Layer";
import styles from "./SyncScene.module.css";

/** Two marketplaces. They only differ in the color of the awning. */
const stores = [
  { x: 24, color: "currentColor" },
  { x: 224, color: "var(--color-accent)" },
];

/** Both routes are drawn as arcs around the clock, out above and back below. */
const routes = {
  out: { d: "M102 62Q160 16 218 62", tip: "M215.4 54.5 218 62l-7.9-.4" },
  back: { d: "M218 96Q160 142 102 96", tip: "M104.6 103.5 102 96l7.9.4" },
};

/** The stock of a store as three pieces, of which one is sold. */
const pieces = [12, 30, 48];

/**
 * How stock is meant to travel between two stores: one is sold on the left,
 * word goes over, the right side follows and answers. Dashed routes, an empty
 * parcel and the clock keep it a plan. There is no check mark, because the
 * service is not available yet.
 */
export function SyncScene() {
  return (
    <>
      <Layer className={styles.out}>
        <path d={routes.out.d} stroke="var(--color-muted)" strokeDasharray="5 6.4" />
        <path d={routes.out.tip} stroke="var(--color-muted)" />
      </Layer>
      <Layer className={styles.back}>
        <path d={routes.back.d} stroke="var(--color-muted)" strokeDasharray="5 6.4" />
        <path d={routes.back.tip} stroke="var(--color-muted)" />
      </Layer>

      <Layer>
        {stores.map(({ x, color }, i) => (
          <g key={x} transform={`translate(${x} 40)`} style={order(i)}>
            <g className={styles.answer}>
              <g className={styles.store}>
                <path d="M-6 74H78" />
                <rect x="6" y="10" width="60" height="64" rx="4" fill="var(--color-card)" />
                <path d="M41 74V47a4 4 0 0 1 4-4h9a4 4 0 0 1 4 4v27" fill="var(--color-accent-soft)" />
                <rect x="13" y="37" width="20" height="20" rx="4" fill="var(--color-accent-soft)" />
                <g className={styles.awning}>
                  {[0, 1, 2, 3, 4, 5].map((stripe) => (
                    <path
                      key={stripe}
                      d={`M${12 * stripe} 0h12v19a6 6 0 0 1-12 0z`}
                      fill={stripe % 2 ? "var(--color-card)" : color}
                      strokeWidth="1.8"
                    />
                  ))}
                </g>
              </g>
            </g>
            <g className={styles.stock}>
              {pieces.map((left, piece) => (
                <g key={left}>
                  <rect x={left} y="87" width="12" height="12" rx="3.6"
                    stroke="var(--color-decor)" strokeWidth="1.5" strokeDasharray="2.6 3" />
                  <rect x={left} y="87" width="12" height="12" rx="3.6" strokeWidth="1.8"
                    fill="var(--color-accent)" className={piece === 2 ? styles.sold : undefined} />
                </g>
              ))}
            </g>
          </g>
        ))}
      </Layer>

      <Layer>
        <g className={styles.clock}>
          <circle cx="160" cy="79" r="19" fill="var(--color-card)" />
          <path className={styles.hours} d="M160 79l7 4.4" strokeWidth="2.6" />
          <path className={styles.minutes} d="M160 79V67.5" />
          <circle cx="160" cy="79" r="1.8" fill="currentColor" stroke="none" />
        </g>
        <g className={styles.parcel} style={{ offsetPath: `path("${routes.out.d}")` }}>
          <g className={styles.freight}>
            <rect x="-10" y="-8" width="20" height="16" rx="3.4" fill="var(--color-card)" />
            <path d="M-10-2.4h20M-2.6-8v5.6M2.6-8v5.6" strokeWidth="1.6" />
          </g>
        </g>
        <circle r="5" className={styles.echo} style={{ offsetPath: `path("${routes.back.d}")` }} />
      </Layer>
    </>
  );
}
