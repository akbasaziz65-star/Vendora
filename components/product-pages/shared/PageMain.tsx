import type { ReactNode } from "react";
import styles from "./PageMain.module.css";

/** `main` of a product page. Panel, header and footer: app/(site)/layout.tsx. */
export function PageMain({ children }: { children: ReactNode }) {
  return <main id="icerik" className={styles.main}>{children}</main>;
}
