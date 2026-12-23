import type { CSSProperties } from "react";
import { starPath } from "@/components/marketing/artParts";
import { cx } from "@/lib/cx";
import { ProductIllustration } from "../../how-it-works/ProductIllustration";
import { Layer } from "./Layer";
import styles from "./ListingScene.module.css";

type Place = { x: number; y: number };

/** Middle and turn of the two sheets, in units of the scene and degrees. */
const photo = { x: 92, y: 80, turn: -7 };
const draft = { x: 228, y: 84, turn: 3 };

const turned = ({ x, y, turn }: typeof photo) => `rotate(${turn} ${x} ${y})`;

/** Where a point of a turned sheet lies in the scene. */
function onSheet({ x, y, turn }: typeof photo, point: Place): Place {
  const angle = (turn * Math.PI) / 180;
  const dx = point.x - x;
  const dy = point.y - y;
  return {
    x: x + dx * Math.cos(angle) - dy * Math.sin(angle),
    y: y + dx * Math.sin(angle) + dy * Math.cos(angle),
  };
}

/** The picture inside the print and the pass of the scan line over it. */
const picture = { x: 48, y: 28, width: 88, height: 84 };
const scan = { start: 900, time: 620 };

/**
 * What the agent sees in the photo and where it goes in the draft: the rim to
 * the title, the handle to the description, the body to the category. `bend`
 * is the height of the arc between the two.
 */
const findings = [
  { seen: { x: 90, y: 50 }, goal: { x: 224, y: 38 }, bend: 34 },
  { seen: { x: 118, y: 70 }, goal: { x: 184, y: 78 }, bend: 16 },
  { seen: { x: 80, y: 86 }, goal: { x: 194, y: 126 }, bend: -26 },
].map(({ seen, goal, bend }, i) => {
  const from = onSheet(photo, seen);
  const to = onSheet(draft, goal);
  const middle = { x: (from.x + to.x) / 2, y: (from.y + to.y) / 2 - 2 * bend };
  return {
    ...seen,
    route:
      `M${from.x.toFixed(1)} ${from.y.toFixed(1)}` +
      `Q${middle.x.toFixed(1)} ${middle.y.toFixed(1)} ${to.x.toFixed(1)} ${to.y.toFixed(1)}`,
    style: {
      "--i": i,
      // The point appears in the moment in which the line passes it.
      "--found": `${Math.round(scan.start + ((seen.y - picture.y) / picture.height) * scan.time)}ms`,
    } as CSSProperties,
  };
});

/** Corners of the viewfinder and the side from which each one closes in. */
const corners = [
  { d: "M54 47v-7a4 4 0 0 1 4-4h7", x: -1, y: -1 },
  { d: "M120 36h7a4 4 0 0 1 4 4v7", x: 1, y: -1 },
  { d: "M131 95v7a4 4 0 0 1-4 4h-7", x: 1, y: 1 },
  { d: "M65 106h-7a4 4 0 0 1-4-4v-7", x: -1, y: 1 },
];

/** Lines of the draft and the moment in which each one is written. */
const lines = [
  { d: "M224 38h44", at: 2010, className: styles.title },
  { d: "M224 51h28", at: 2120 },
  { d: "M184 78h86", at: 2130 },
  { d: "M184 90h78", at: 2220 },
  { d: "M184 102h54", at: 2310 },
];

/**
 * A photo lands, the agent finds three things in it and carries each one to
 * its place in the draft. The ring at the end stays empty: the approval is up
 * to the seller.
 */
export function ListingScene() {
  return (
    <>
      <Layer className={styles.photoShadow}>
        <rect x="45" y="29" width="104" height="120" rx="13" transform={turned(photo)}
          fill="currentColor" stroke="none" opacity=".09" />
      </Layer>
      <Layer className={styles.photo}>
        <g className={styles.recoil}>
          <g transform={turned(photo)}>
            <rect x="40" y="20" width="104" height="120" rx="12" fill="var(--color-card)" />
            <rect {...picture} rx="7" fill="var(--color-accent-soft)" stroke="none" />
            <ProductIllustration x="57" y="36" width="72" height="63" stroke="none" />
            {/* The inner drawing cuts the light off at the edge of the picture. */}
            <svg {...picture}>
              <g className={styles.scan} stroke="none">
                <rect y="-22" width="88" height="22" fill="var(--color-accent)" opacity=".34" />
                <rect y="-1.2" width="88" height="2.4" fill="var(--color-info-ink)" />
              </g>
            </svg>
            {corners.map(({ d, x, y }) => (
              <path
                key={d}
                d={d}
                className={styles.corner}
                style={{ "--x": `${x * 9}px`, "--y": `${y * 9}px` } as CSSProperties}
              />
            ))}
            {findings.map(({ x, y, route, style }) => (
              <g key={route} style={style}>
                <circle className={styles.echo} cx={x} cy={y} r="4" stroke="var(--color-info-ink)" />
                <circle className={styles.point} cx={x} cy={y} r="3.6"
                  fill="var(--color-accent)" strokeWidth="1.6" />
              </g>
            ))}
          </g>
        </g>
      </Layer>

      <Layer className={styles.draftShadow}>
        <rect x="177" y="26" width="112" height="136" rx="16" transform={turned(draft)}
          fill="currentColor" stroke="none" opacity=".1" />
      </Layer>
      <Layer className={styles.draft}>
        <g transform={turned(draft)}>
          <rect x="172" y="16" width="112" height="136" rx="15" fill="currentColor" />
          <g className={styles.picture}>
            <rect x="184" y="28" width="32" height="32" rx="9" fill="var(--color-accent-soft)" stroke="none" />
            <ProductIllustration x="186.5" y="31.5" width="28" height="24.5" stroke="none" />
          </g>
          {lines.map(({ d, at, className }) => (
            <path
              key={d}
              d={d}
              pathLength="1"
              className={cx(styles.line, className)}
              style={{ "--at": `${at}ms` } as CSSProperties}
            />
          ))}
          <g className={styles.category}>
            <rect x="184" y="116" width="48" height="20" rx="10" stroke="var(--color-accent)" strokeWidth="1.6" />
            <path d="M194 126h28" stroke="var(--color-accent)" strokeWidth="3.4" />
          </g>
          <circle className={styles.approval} cx="262" cy="126" r="9" pathLength="1"
            stroke="var(--color-on-dark-muted)" strokeWidth="1.8" />
          <rect className={styles.shade} x="172" y="16" width="112" height="136" rx="15"
            fill="var(--color-card)" stroke="none" />
        </g>
      </Layer>

      <Layer>
        {findings.map(({ route, style }) => (
          <circle key={route} r="4" className={styles.flying}
            style={{ ...style, offsetPath: `path("${route}")` }} />
        ))}
        <g transform="translate(289 20) scale(.74)">
          <path className={styles.star} d={starPath} fill="var(--color-accent)" strokeWidth="2.4" />
        </g>
      </Layer>
    </>
  );
}
