import type { ReactNode } from "react";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteHeader } from "@/components/site/SiteHeader";
import styles from "./MarketingPageShell.module.css";

/** Dark shell, light panel, header and footer of a product page. */
export function MarketingPageShell({ children }: { children: ReactNode }) {
  return (
    <>
      <div className="m-frame rounded-xl bg-ground">
        <SiteHeader />
        <main className={styles.main}>{children}</main>
      </div>
      <SiteFooter />
    </>
  );
}
