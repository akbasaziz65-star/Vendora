import type { ServiceDetails } from "./serviceDetails";
import styles from "./ServiceScene.module.css";

/** An illustration of the selected task. It never supplies product data. */
export function ServiceScene({ motion }: Pick<ServiceDetails, "motion">) {
  const Scene = scenes[motion];
  return (
    <svg
      aria-hidden="true"
      className={styles.scene}
      viewBox="0 0 248 116"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <ellipse cx="124" cy="59" rx="109" ry="36" transform="rotate(-10 124 59)"
        stroke="var(--color-line)" strokeWidth="1.25" />
      <Scene />
      <g className={styles.spark} fill="currentColor" stroke="none">
        <path d="M213 55Q213 66 224 66Q213 66 213 77Q213 66 202 66Q213 66 213 55Z" />
        <circle cx="224" cy="52" r="2.5" fill="var(--color-accent)" />
      </g>
    </svg>
  );
}

function Listing() {
  return (
    <>
      <g className={styles.source}>
        <g transform="rotate(-10 85 58)">
          <rect x="46" y="23" width="80" height="73" rx="10" fill="var(--color-card)" />
          <rect x="53" y="30" width="66" height="51" rx="5" fill="var(--color-accent-soft)" stroke="none" />
          <path d="M53 66 73 48l15 14 9-8 22 18v9H53Z" fill="var(--color-accent)" stroke="none" />
          <circle cx="100" cy="42" r="6" fill="currentColor" />
        </g>
      </g>
      <g className={styles.result}>
        <g transform="rotate(6 153 57)">
          <rect x="114" y="14" width="78" height="88" rx="11" fill="currentColor" />
          <rect x="125" y="26" width="24" height="24" rx="6" fill="var(--color-accent)" stroke="none" />
          <path d="m131 38 4 4 8-9" />
          <g stroke="var(--color-card)" strokeWidth="3">
            <path className={styles.ink} d="M126 62h53" />
            <path className={styles.ink} d="M126 73h46" />
            <path className={styles.ink} d="M126 84h27" />
          </g>
        </g>
      </g>
    </>
  );
}

function Reply() {
  return (
    <>
      <g className={styles.source}>
        <path d="M62 19h73q15 0 15 15v21q0 15-15 15H75L55 83V69q-9-3-9-14V34q0-15 16-15Z"
          fill="var(--color-card)" />
        <path d="M62 36h52M62 47h30" strokeWidth="3" />
      </g>
      <g className={styles.result}>
        <path d="M119 47h64q14 0 14 14v14q0 10-10 13v12l-18-11h-50q-14 0-14-14V61q0-14 14-14Z"
          fill="currentColor" />
        {[133, 151, 169].map(x => (
          <circle key={x} className={styles.dot} cx={x} cy="68" r="4" fill="var(--color-accent)" stroke="none" />
        ))}
      </g>
    </>
  );
}

function Alert() {
  return (
    <>
      <g className={styles.source}>
        <path fill="var(--color-card)" d="m54 37 42-20 41 20v45l-41 20-42-20Z" />
        <path fill="var(--color-accent-soft)" d="M54 37 96 57v45L54 82Z" />
        <path d="m96 57 41-20" />
        <path fill="var(--color-accent)" d="m70 29 42 21v15l10-5V45L80 24Z" />
        <path d="m64 69 14 7" />
      </g>
      <g className={styles.result}>
        <circle cx="158" cy="50" r="32" fill="currentColor" />
        <g className={styles.bell} stroke="var(--color-accent)" strokeWidth="3">
          <path d="M143 58q4-4 4-12a11 11 0 0 1 22 0q0 8 4 12ZM155 64q3 4 6 0M158 32v3" />
        </g>
      </g>
    </>
  );
}

function Summary() {
  return (
    <>
      <g className={styles.source}>
        <rect x="54" y="18" width="134" height="82" rx="13" fill="var(--color-card)" />
        <path d="M70 33h36" strokeWidth="4" />
        <path d="M71 86h100" stroke="var(--color-line)" />
        {[21, 34, 24, 43, 31, 51, 37].map((height, index) => (
          <rect className={styles.bar} key={index} x={70 + 15 * index} y={82 - height}
            width="10" height={height} rx="4" stroke="none"
            fill={index === 5 ? "var(--color-accent)" : "currentColor"} />
        ))}
      </g>
    </>
  );
}

function Sync() {
  return (
    <>
      {[46, 143].map((x, i) => (
        <g key={x} transform={`translate(${x} 35)`}>
          <g className={i ? styles.result : styles.source}>
            <rect x="4" y="11" width="50" height="38" rx="5" fill="var(--color-card)" />
            <path d="M0 16 6 0h46l6 16q-6 9-14 0-7 9-15 0-7 9-15 0-7 9-14 0Z"
              fill="var(--color-track)" />
            <path d="M22 49V30h14v19" />
          </g>
        </g>
      ))}
      <g className={styles.exchange} stroke="var(--color-muted)" strokeDasharray="4 5">
        <path d="M91 27q31-28 63 0M154 90q-31 28-63 0" />
      </g>
    </>
  );
}

const scenes = { focus: Listing, nudge: Reply, ring: Alert, grow: Summary, turn: Sync };
