import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { NoOrders, OrderTable } from "@/components/panel/OrderTable";
import { RowGlow } from "@/components/panel/overview/RowGlow";
import styles from "@/components/panel/Overview.module.css";
import { PanelPage } from "@/components/panel/PanelPage";
import { getOrders } from "@/lib/panel/queries";

export const metadata: Metadata = { title: "Siparişler — Vendora" };

export default async function OrdersPage() {
  const orders = await getOrders(100);
  return (
    <PanelPage title="Siparişler" lead="Web mağazandan ve pazaryerlerinden gelen son siparişler.">
      {orders.length ? (
        <div className={styles.orders} style={{ "--enter-delay": "120ms" } as CSSProperties}>
          <OrderTable orders={orders} caption="Siparişler" />
          <RowGlow rows="tbody tr" className={styles.light} />
        </div>
      ) : (
        <NoOrders />
      )}
    </PanelPage>
  );
}
