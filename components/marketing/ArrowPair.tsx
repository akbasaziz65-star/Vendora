import styles from "./ArrowPair.module.css";
import { ArrowRightIcon } from "./icons";

/**
 * One arrow leaves to the right while its twin arrives from the left. It
 * listens to the nearest ancestor with `data-arrows`.
 */
export function ArrowPair() {
  return (
    <span className={styles.pair}><ArrowRightIcon /><ArrowRightIcon /></span>
  );
}
