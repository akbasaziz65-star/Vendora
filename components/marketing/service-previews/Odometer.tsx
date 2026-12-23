import { cx } from "@/lib/cx";
import styles from "./Odometer.module.css";
import { order } from "./order";

const digits = Array.from("0123456789");

/**
 * A formatted number whose digits roll into place, each in a channel of its
 * own. Channels are one digit wide from the start, so nothing moves sideways.
 * Without animation it simply shows the number.
 *
 * Set `--roll-delay` and `--roll-time` around it.
 */
export function Odometer({ value, className }: { value: string; className?: string }) {
  const characters = Array.from(value);
  return (
    <span className={cx(styles.odometer, className)}>
      {characters.map((character, i) => {
        const last = i === characters.length - 1;
        if (!digits.includes(character)) {
          return <span key={i} className={styles.mark} style={order(i)}>{character}</span>;
        }
        return (
          <span key={i} className={styles.channel} style={order(i)}>
            <span
              className={styles.strip}
              // One full turn, then on to the digit itself.
              style={{ transform: `translateY(${-(10 + Number(character)) * 1.2}em)` }}
            >
              {/* It starts at a single 0, not at a row of leading zeros. */}
              <span>{last ? "0" : "\u00a0"}</span>
              {[...digits.slice(1), ...digits].map((digit, row) => (
                <span key={row}>{digit}</span>
              ))}
            </span>
          </span>
        );
      })}
    </span>
  );
}
