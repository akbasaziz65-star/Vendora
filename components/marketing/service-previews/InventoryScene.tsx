import { AlertIcon } from "../icons";
import styles from "./InventoryScene.module.css";
import { order } from "./order";

/**
 * Six boxes on one isometric grid: `a` runs to the lower right, `b` to the
 * lower left, `up` to the next layer. In the order in which they are painted
 * and in which they fall. `leave` is the turn in which a box is sold.
 */
const boxes: { a: number; b: number; up: number; leave?: number }[] = [
  { a: 0, b: 0, up: 0 },
  { a: 1, b: 0, up: 0 },
  { a: 0, b: 1, up: 0 },
  { a: 1, b: 1, up: 0, leave: 2 },
  { a: 0, b: 0, up: 1, leave: 1 },
  { a: 1, b: 0, up: 1, leave: 0 },
];
const place = ({ a, b, up }: (typeof boxes)[number]) =>
  `translate(${50 + 28 * (a - b)} ${40 + 14 * (a + b) - 30 * up})`;

const stock = { from: 24, to: 3 };
const steps = Array.from({ length: stock.from - stock.to + 1 }, (_, i) => stock.from - i);

/** The light comes from the upper left on every box. */
function Box() {
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <g stroke="var(--color-ink)" strokeWidth="1.4">
        <path d="M28 0 56 14 28 28 0 14Z" fill="var(--color-card)" />
        <path d="M0 14 28 28V58L0 44Z" fill="var(--color-info)" />
        <path d="M28 28 56 14V44L28 58Z" fill="var(--color-accent)" />
      </g>
      {/* Tape over the lid and down the front, then the shipping label. */}
      <path d="M38 5 46 9 18 23V34L10 30V19Z" fill="var(--color-accent)" opacity=".75" />
      <path d="M10 19 18 23" stroke="var(--color-ink)" strokeWidth=".8" opacity=".5" />
      <path d="M35 37 50 29.5V41L35 48.5Z" fill="var(--color-card)" />
      <path d="M38 39.5 47 35M38 43 44 40" stroke="var(--color-ink)" strokeWidth="1.1" opacity=".65" />
    </g>
  );
}

/** Boxes, number and gauge drop in the same three turns, 24 to 17, 10 and 3. */
export function InventoryScene() {
  return (
    <div className={styles.scene}>
      <div className={styles.shelf}>
        <div>
          <div className={styles.name}>Beyaz Sneaker</div>
          <div className={styles.quantity}>
            <span className={styles.window}>
              <span className={styles.strip}>
                {steps.map((value) => <span key={value}>{value}</span>)}
              </span>
            </span>
            <span className={styles.unit}>adet</span>
            {[0, 1, 2].map((turn) => (
              <span key={turn} style={order(turn)} className={styles.sold}>−7</span>
            ))}
          </div>
        </div>
        <svg viewBox="0 0 156 132" fill="none" className={styles.boxes}>
          {/* All shadows lie on the floor, under every box. */}
          {boxes.map((box, i) => box.up === 0 && (
            <g key={i} transform={place(box)}>
              <g style={order(box.leave ?? 0)} className={box.leave === undefined ? undefined : styles.fadeOut}>
                <path style={order(i)} className={styles.shadow} d="M28 34 62 47 30 63-4 47Z" fill="var(--color-info-ink)" />
              </g>
            </g>
          ))}
          {boxes.map((box, i) => (
            <g key={i} transform={place(box)}>
              <g
                style={order(box.leave ?? 0)}
                className={box.leave === undefined ? undefined : box.up ? styles.lifted : styles.pulled}
              >
                <g style={order(i)} className={styles.falling}>
                  {/* The two boxes that carry others give way and recover. */}
                  <g className={i < 2 ? styles.carrying : undefined} style={order(i)}><Box /></g>
                </g>
              </g>
            </g>
          ))}
        </svg>
      </div>

      <div className={styles.gauge}><i /><i /></div>
      <div className={styles.warning}><AlertIcon /> Stok azalıyor</div>
    </div>
  );
}
