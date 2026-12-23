import type { ReactNode } from "react";
import { Logo } from "@/components/site/Logo";
import { ClockIcon } from "../icons";
import styles from "./StoresScene.module.css";
import { order } from "./order";

/** Three invented shops. No names or logos: the list is not decided yet. */
const stores: { x: number; tone: string; front: ReactNode; sign: ReactNode }[] = [
  {
    x: 52,
    tone: "var(--color-accent)",
    front: (
      <>
        <path d="M-20 60V35a3 3 0 0 1 3-3h9a3 3 0 0 1 3 3v25Z" fill="var(--color-info)" />
        <path d="M-9 47v.1" strokeWidth="2.6" />
        <path d="M2 32h18v17H2Z" fill="var(--color-accent-soft)" />
        <path d="M2 43h18M6 43v-5h5v5M14 43v-4h3v4" strokeWidth="1.2" />
      </>
    ),
    sign: <circle cy="-4" r="5" fill="var(--color-card)" />,
  },
  {
    x: 168,
    tone: "var(--color-warning)",
    front: (
      <>
        <path d="M-8 60V34a8 8 0 0 1 16 0v26Z" fill="var(--color-warning)" />
        <path d="M0 27v33M-3 46v.1M3 46v.1" strokeWidth="1.4" />
        <path d="M-21 33h8v15h-8ZM13 33h8v15h-8Z" fill="var(--color-accent-soft)" />
        <path d="M-19 45l4-9M15 45l4-9" stroke="var(--color-card)" strokeWidth="1.8" />
      </>
    ),
    sign: <path d="M0 1V-12l13 4-13 4" fill="var(--color-warning)" />,
  },
  {
    x: 284,
    tone: "var(--color-success)",
    front: (
      <>
        <path d="M8 60V32h13v28Z" fill="var(--color-success)" />
        <path d="M11 36h7v8h-7Z" fill="var(--color-accent-soft)" strokeWidth="1.2" />
        <path d="M-21 32H1v16h-22Z" fill="var(--color-accent-soft)" />
        <path d="M-10 32v16" strokeWidth="1.2" />
        <path d="M-17 60v-6h8v6ZM-13 54c-5-1-5-6-3-7 2 1 3 3 3 7 0-5 2-7 5-7 0 4-2 7-5 7" fill="var(--color-success)" strokeWidth="1.2" />
      </>
    ),
    sign: <path d="M-13-9h26v9h-26Z" fill="var(--color-card)" />,
  },
];

const hub = { x: 168, y: 152 };
const route = (x: number) => `M${hub.x} ${hub.y - 22}C${hub.x} 98 ${x} 122 ${x} 86`;

/**
 * The plan in one story: the first shop sells, the news goes to Vendora, and
 * the other two shops follow. "Yakında" and the last line say it is a plan.
 */
export function StoresScene() {
  return (
    <div className={styles.scene}>
      <div className={styles.map}>
        <svg viewBox="0 0 336 184" fill="none" strokeLinejoin="round" strokeLinecap="round">
          {stores.map(({ x }, i) => (
            <g key={x} style={order(i)} className={i ? styles.receives : styles.sells}>
              <path d={route(x)} pathLength="1" className={styles.route} />
              <path d={route(x)} pathLength="1" className={styles.trail} />
              <circle r="4" className={styles.packet} style={{ offsetPath: `path("${route(x)}")` }} />
              <circle cx={x} cy="84" r="3.5" className={styles.socket} />
              <circle cx={x} cy="84" r="4" className={styles.ripple} />
            </g>
          ))}
          {stores.map(({ x, tone, front, sign }, i) => (
            <g key={x} transform={`translate(${x} 18)`} style={order(i)} className={i ? styles.receives : styles.sells}>
              <ellipse cx="3" cy="60.5" rx="37" ry="3.5" fill="var(--color-info-ink)" className={styles.shadow} />
              <g className={styles.shop}>
                <g stroke="var(--color-ink)" strokeWidth="1.6">
                  <g className={styles.building}>
                    {/* A narrow side wall is all the perspective it takes. */}
                    <path d="M26 16 34 12V55l-8 5Z" fill="var(--color-track)" />
                    <path d="M-26 16H26V60H-26Z" fill="var(--color-card)" />
                    {front}
                  </g>
                  <g className={styles.sign}>{sign}</g>
                  <g className={styles.awning}>
                    <path d="M-30 8-24 1H34L30 8Z" fill={tone} />
                    <path d="M30 8 34 1V12l-4 8Z" fill={tone} />
                    {[0, 1, 2, 3].map((strip) => (
                      <path key={strip} d={`M${-30 + strip * 15} 8h15v11a7.5 7.5 0 0 1-15 0Z`}
                        fill={strip % 2 ? "var(--color-card)" : tone} />
                    ))}
                  </g>
                </g>
              </g>
              {/* Stock in this shop: 5 before, 4 after the sale. */}
              <g transform="translate(35 4)">
                <g className={styles.badge}>
                  <circle r="9.5" fill="var(--color-ink)" />
                  <text className={styles.before}>5</text>
                  <text className={styles.after}>4</text>
                </g>
              </g>
            </g>
          ))}
        </svg>
        <span className={styles.hub}><Logo variant="symbol" tone="light" /></span>
      </div>
      <div className={styles.planned}><ClockIcon /> Planlanan stok eşitleme</div>
    </div>
  );
}
