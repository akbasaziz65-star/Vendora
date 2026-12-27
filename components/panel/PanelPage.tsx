import type { ReactNode } from "react";
import { cx } from "@/lib/cx";
import { getShop } from "@/lib/panel/queries";
import { HeaderActions } from "./HeaderActions";
import styles from "./PanelPage.module.css";
import { SampleLabel } from "./StatusBadge";

/** Title row and content width of every page but the overview. */
export async function PanelPage({ title, lead, own, children }: {
  title: string;
  lead: string;
  /** The page shows data of the account itself, so it is no sample. */
  own?: boolean;
  children: ReactNode;
}) {
  const { sample } = await getShop();
  return (
    <main id="icerik" tabIndex={-1} className="mx-auto max-w-page px-5 py-6 outline-none lg:px-8 lg:py-8">
      <header className="flex flex-wrap items-center justify-between gap-x-6 gap-y-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-3">
            <h1 className={cx(styles.title, "text-[1.625rem] leading-snug font-semibold")}>
              <span>{title}</span>
            </h1>
            {sample && !own && <span className={styles.mark}><SampleLabel /></span>}
          </div>
          <p className={cx(styles.lead, "text-ui text-muted")}>{lead}</p>
        </div>
        <HeaderActions compact />
      </header>
      <div className={cx(styles.body, "mt-6")}>{children}</div>
    </main>
  );
}
