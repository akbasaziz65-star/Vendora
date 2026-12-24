import type { Metadata } from "next";
import { Avatar } from "@/components/panel/Avatar";
import { HeaderActions } from "@/components/panel/HeaderActions";
import { panelRoutes } from "@/components/panel/navigation";
import { NoOrders, OrderTable } from "@/components/panel/OrderTable";
import { PanelSearch, type SearchEntry } from "@/components/panel/PanelSearch";
import { RecentSales } from "@/components/panel/RecentSales";
import { SalesPanel } from "@/components/panel/SalesPanel";
import { SectionTitle } from "@/components/panel/SectionTitle";
import { Shortcuts } from "@/components/panel/Shortcuts";
import { TodayCards } from "@/components/panel/TodayCards";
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
    ...listings.map(({ id, title }) => ({ key: id, label: title, detail: "İlan", href: panelRoutes.listings })),
  ];

  return (
    <main id="icerik" tabIndex={-1} className="mx-auto max-w-page px-5 py-6 outline-none lg:px-8 lg:py-8">
      <header className="flex flex-wrap items-center justify-between gap-x-6 gap-y-4">
        <div className="flex items-center gap-4 xl:w-74">
          <Avatar name={fullName} className="size-12 text-sm" />
          <div>
            <h1 className="text-title leading-snug font-semibold">
              {firstName ? `Merhaba, ${firstName}!` : "Merhaba!"}
            </h1>
            <p className="text-ui leading-snug text-muted">Bugün mağazanda neler oluyor, bir bak</p>
          </div>
        </div>
        <PanelSearch entries={entries} className="w-full max-w-92 max-xl:order-last max-xl:max-w-none xl:flex-1" />
        <HeaderActions />
      </header>

      <div className="mt-6 grid grid-cols-1 gap-7 xl:grid-cols-[minmax(0,1fr)_320px] xl:items-start">
        <div className="min-w-0">
          <section>
            <SectionTitle sample={sample} link={{ label: "Tümünü gör", href: panelRoutes.queue }}>
              Bugün senin için
            </SectionTitle>
            <TodayCards agent={agent} sample={sample} />
          </section>
          <nav aria-label="Kısayollar">
            <Shortcuts />
          </nav>
          <section className="mt-6">
            <SectionTitle sample={sample} link={{ label: "Tüm siparişler", href: panelRoutes.orders }}>
              Son siparişler
            </SectionTitle>
            {orders.length ? <OrderTable orders={orders.slice(0, 4)} caption="Son siparişler" /> : <NoOrders />}
          </section>
        </div>
        <SalesPanel sales={sales} sample={sample}>
          <RecentSales sales={recentSales} now={now} />
        </SalesPanel>
      </div>
    </main>
  );
}
