import type { CSSProperties, ReactNode } from "react";
import { cx } from "@/lib/cx";
import styles from "../ServiceScene.module.css";

/**
 * One sheet of a scene. All sheets share the same 320 by 172 units, so they
 * stay in register, while each one can turn in space on its own. Shapes inside
 * a single drawing cannot do that.
 */
export function Layer({
  className,
  style,
  children,
}: {
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
}) {
  return (
    <svg viewBox="0 0 320 172" className={cx(styles.layer, className)} style={style}>
      {children}
    </svg>
  );
}
