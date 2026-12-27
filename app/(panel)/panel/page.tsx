import type { Metadata } from "next";
import { Reveal } from "@/components/marketing/Reveal";
import { HeaderActions } from "@/components/panel/HeaderActions";
import { panelRoutes } from "@/components/panel/navigation";
import { NoOrders, OrderTable } from "@/components/panel/OrderTable";
import { RowGlow } from "@/components/panel/overview/RowGlow";
import { Welcome } from "@/components/panel/overview/Welcome";
import styles from "@/components/panel/Overview.module.css";
import { PanelSearch, type SearchEntry } from "@/components/panel/PanelSearch";
import { RecentSales } from "@/components/panel/RecentSales";
import { SalesPanel } from "@/components/panel/SalesPanel";
import { SectionTitle } from "@/components/panel/SectionTitle";
import { Shortcuts } from "@/components/panel/Shortcuts";
import { TodayCards } from "@/components/panel/TodayCards";
import { cx } from "@/lib/cx";
import { exactMoney } from "@/lib/panel/format";
import { getListings, getOrders, getOverview, getShop } from "@/lib/panel/queries";
import { getSeller } from "@/lib/panel/session";

export const metadata: Metadata = { title: "Genel bakış — Vendora" };

export default async function OverviewPage() {
  const [{ fullName, firstName }, { now, sample }, overview, orders, listings] = await Promise.all([
    getSeller(), getShop(), getOverview(), getOrders(100), getListings(),
  ]);
  const { agent, sales, recentSales } = overview;

  const entries: SearchEntry[] = [
    ...orders.map(({ number, customer, total }) => ({
      key: number,
      label: customer,
      detail: `Sipariş #${number} · ${exactMoney(total)}`,
      href: `${panelRoutes.orders}#${number}`,
    })),
    ...listings.map(({ id, title }) => ({ key: id, label: title, detail: "İlan", href: `${panelRoutes.listings}/${id}` })),
  ];

  return (
    <main id="icerik" tabIndex={-1} className={cx(styles.page, "mx-auto max-w-page px-5 py-6 outline-none lg:px-8 lg:py-8")}>
      <header className="flex flex-wrap items-center justify-between gap-x-6 gap-y-4">
        <Welcome fullName={fullName} firstName={firstName} />
        <PanelSearch
          entries={entries}
          className="w-full max-w-92 animate-fade-up [--enter-delay:90ms] max-xl:order-last max-xl:max-w-none xl:flex-1"
        />
        <div className="animate-fade-up [--enter-delay:140ms]">
          <HeaderActions />
        </div>
      </header>

      <div className="mt-6 grid grid-cols-1 gap-7 xl:grid-cols-[minmax(0,1fr)_320px] xl:items-start">
        <div className="min-w-0">
          <section>
            <div className="animate-fade-up [--enter-delay:80ms]">
              <SectionTitle sample={sample} link={{ label: "Tümünü gör", href: panelRoutes.queue }}>
                Bugün senin için
              </SectionTitle>
            </div>
            <TodayCards agent={agent} sample={sample} />
          </section>
          <nav aria-label="Kısayollar">
            <Shortcuts />
          </nav>
          <section className="mt-6">
            <Reveal className="animate-fade-up [--enter-delay:430ms]">
              <SectionTitle sample={sample} link={{ label: "Tüm siparişler", href: panelRoutes.orders }}>
                Son siparişler
              </SectionTitle>
            </Reveal>
            <Reveal className={styles.orders}>
              {orders.length ? <OrderTable orders={orders.slice(0, 4)} caption="Son siparişler" /> : <NoOrders />}
              <RowGlow rows="tbody tr" className={styles.light} />
            </Reveal>
          </section>
        </div>
        <Reveal className="min-w-0 [--enter-delay:240ms]">
          <SalesPanel sales={sales} sample={sample}>
            <RecentSales sales={recentSales} now={now} />
          </SalesPanel>
        </Reveal>
      </div>
    </main>
  );
}
