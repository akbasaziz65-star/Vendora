import type { CSSProperties } from "react";
import { SymbolShapes } from "@/components/marketing/artParts";
import { order } from "@/components/marketing/service-previews/order";
import { Layer } from "./Layer";
import styles from "./ReplyScene.module.css";

/**
 * The three lines of the answer. Each one begins as a dot of the thinking
 * bubble, `dot` is its place there.
 */
const answer = [
  { x: 144, y: 98, width: 114, dot: { x: 230, y: 128 } },
  { x: 144, y: 112, width: 98, dot: { x: 244, y: 128 } },
  { x: 144, y: 126, width: 66, dot: { x: 258, y: 128 } },
];

/**
 * A question arrives, the agent thinks, and the three dots it thinks with
 * stretch into the lines of a draft. The pencil at the end says that the
 * seller can still change it. Nothing is sent.
 */
export function ReplyScene() {
  return (
    <>
      <Layer>
        <g className={styles.question}>
          <path
            d="M44 14h96a18 18 0 0 1 18 18v18a18 18 0 0 1-18 18H66L44 84V68a18 18 0 0 1-18-18V32a18 18 0 0 1 18-18z"
            fill="var(--color-card)"
          />
          <g className={styles.mark}>
            <circle cx="52" cy="41" r="13" fill="var(--color-accent)" stroke="none" />
            <path d="M48.5 37.5a3.5 3.5 0 1 1 5.6 2.8c-1.4 1-2.1 1.6-2.1 3.2M52 47.2v.01" strokeWidth="2.2" />
          </g>
          <path className={styles.words} style={order(0)} d="M76 35h62" pathLength="1" />
          <path className={styles.words} style={order(1)} d="M76 48h40" pathLength="1" />
        </g>
      </Layer>

      {/* The bubble grows out of the agent, so everything hangs on its corner. */}
      <div className={styles.breath}>
        <Layer>
          <path d="M250 134h28v26z" fill="currentColor" stroke="none" />
        </Layer>
        <Layer className={styles.bubble}>
          <rect x="126" y="80" width="154" height="66" rx="18" fill="currentColor" stroke="none" />
        </Layer>
        <Layer>
          {answer.map(({ x, y, width, dot }, i) => (
            <path
              key={y}
              d={`M${x} ${y}h${width}`}
              pathLength="1"
              className={styles.line}
              style={
                {
                  "--i": i,
                  "--x": `${dot.x - x}px`,
                  "--y": `${dot.y - y}px`,
                } as CSSProperties
              }
            />
          ))}
        </Layer>
      </div>

      <Layer>
        <g className={styles.agent}>
          <circle cx="299" cy="148" r="14" fill="currentColor" stroke="var(--color-card)" strokeWidth="3" />
          <g transform="translate(291.8 141.4) scale(.6)">
            <SymbolShapes body="white" />
          </g>
        </g>
        <g className={styles.pencil}>
          <circle cx="277" cy="82" r="13" fill="var(--color-accent)" stroke="var(--color-card)" strokeWidth="3" />
          <g transform="translate(270.4 75.4) scale(.55)">
            <path className={styles.nib} strokeWidth="3.2"
              d="M4 20v-4.5L15.5 4 20 8.5 8.5 20zM13 6.5l4.5 4.5" />
          </g>
        </g>
      </Layer>
    </>
  );
}
