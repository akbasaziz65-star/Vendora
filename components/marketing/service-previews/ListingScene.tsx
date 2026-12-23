import { cx } from "@/lib/cx";
import { CheckIcon } from "../icons";
import styles from "./ListingScene.module.css";
import { Odometer } from "./Odometer";
import { SneakerArt, sneakerOutline } from "./SneakerArt";
import { order } from "./order";

/** What the scan finds comes back in the description below the photo. */
const findings = [
  { label: "Mavi panel", place: styles.panel, line: "M62 34 84 66", x: 84, y: 70 },
  { label: "Bağcık", place: styles.laces, line: "M204 30 178 50", x: 175, y: 53 },
  { label: "Kalın taban", place: styles.sole, line: "M270 62 256 98", x: 254, y: 101 },
];

/** Photo in, draft out. The last frame is a draft, not a published listing. */
export function ListingScene() {
  return (
    <div className={styles.scene}>
      <div className={styles.photo}>
        <svg viewBox="0 0 320 132" fill="none">
          <path d="M0 108H320" stroke="var(--color-card)" strokeWidth="1.5" />
          <ellipse className={styles.shadow} cx="167" cy="117" rx="104" ry="5.5" fill="var(--color-info-ink)" />
          <g className={styles.shoe}><SneakerArt /></g>
        </svg>
        {/* Light that only exists in a narrow window under the scan line. */}
        <svg viewBox="0 0 320 132" className={styles.shine}>
          <path d={sneakerOutline} fill="var(--color-card)" fillOpacity=".5"
            stroke="var(--color-info-ink)" strokeWidth="2.2" strokeLinejoin="round" />
        </svg>
        <svg viewBox="0 0 320 132" fill="none" strokeLinecap="round">
          {findings.map(({ line, x, y }, i) => (
            <g key={x} style={order(i)} className={styles.finding}>
              <path d={line} pathLength="1" stroke="var(--color-info-ink)" />
              <circle cx={x} cy={y} r="3" fill="var(--color-card)" stroke="var(--color-info-ink)" strokeWidth="1.6" />
            </g>
          ))}
        </svg>
        {findings.map(({ label, place }, i) => (
          <span key={label} style={order(i)} className={cx(styles.label, place)}>{label}</span>
        ))}
        <i className={styles.scan} />
        {[0, 1, 2, 3].map((corner) => (
          <svg key={corner} viewBox="0 0 18 18" fill="none" className={styles.corner}>
            <path d="M2 16V7a5 5 0 0 1 5-5h9" pathLength="1" />
          </svg>
        ))}
      </div>

      <div className={styles.heading}>
        <span>
          {Array.from("Beyaz Sneaker", (letter, i) => (
            <span key={i} style={order(i)}>{letter}</span>
          ))}
        </span>
        <span className={styles.price}>₺&nbsp;<Odometer value="1.249" /></span>
      </div>
      <div className={styles.copy}>
        <div>Bağcıklı, beyaz spor ayakkabı.</div>
        <div>Mavi detaylar ve kalın taban.</div>
      </div>
      <div className={styles.foot}>
        <span className={styles.category}>Spor ayakkabı</span>
        <span className={styles.done}><CheckIcon /><span>İlan taslağı hazır</span></span>
      </div>
    </div>
  );
}
