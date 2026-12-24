import type { ReactNode } from "react";
import { order } from "@/components/marketing/service-previews/order";
import styles from "./ShortcutScenes.module.css";

/* The four icons of the shortcuts, cut into the parts that move. At rest they
   look like the same icons in the menu. */

function Scene({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className ? `${styles.icon} ${className}` : styles.icon}
    >
      {children}
    </svg>
  );
}

/** Aims at the mouse, the shutter closes and opens, light leaves the lens. */
export function CameraScene() {
  return (
    <>
      <span className={styles.halo} />
      <Scene className={styles.camera}>
        <g className={styles.body}>
          <path d="M4 8h3l2-3h6l2 3h3v11H4z" />
          <circle cx="12" cy="13" r="3" className={styles.lens} />
          <circle cx="12" cy="13" r="3.4" fill="currentColor" stroke="none" className={styles.shutter} />
        </g>
        <path d="M19.6 3.4V.8M21.9 4.6 23.8 2.7M23 7.2h2.6" stroke="var(--color-accent)" className={styles.flash} />
      </Scene>
    </>
  );
}

/** A sheet falls in, straightens, gets smaller and slides behind the front. */
export function TrayScene() {
  return (
    <Scene>
      <g className={styles.tray}>
        <path d="M6 5h12l3 9v5H3v-5z" />
        <g className={styles.letter}>
          <rect x="7.6" y="3" width="8.8" height="11" rx="1.6" fill="var(--color-accent)" stroke="none" />
          <path d="M10 6.4h4M10 9.4h2.4" stroke="var(--color-dark)" strokeWidth="1.5" />
        </g>
        {/* Filled like the disc, so it hides what has fallen in. */}
        <path d="M3 14h5l1.5 2.5h5L16 14h5v5H3z" fill="var(--color-dark)" />
      </g>
    </Scene>
  );
}

/** Takes a breath, then someone types. The dots stay while it is pointed at. */
export function ChatScene() {
  return (
    <Scene>
      <g className={styles.bubble}>
        <path d="M4 5h16v11H8l-4 4z" />
        {[8.4, 12, 15.6].map((x, i) => (
          <circle key={x} cx={x} cy="10.5" r="1.25" fill="currentColor" stroke="none" className={styles.dot} style={order(i)} />
        ))}
      </g>
    </Scene>
  );
}

/** Three bars grow one after the other and a line of light reads them. */
export function BarsScene() {
  return (
    <Scene className={styles.bars}>
      {["M5 20v-9", "M12 20V5", "M19 20v-6"].map((d, i) => (
        <path key={d} d={d} className={styles.bar} style={order(i)} />
      ))}
      <path d="M12 1.5v21" stroke="var(--color-accent)" strokeWidth="1.6" className={styles.scan} />
    </Scene>
  );
}
