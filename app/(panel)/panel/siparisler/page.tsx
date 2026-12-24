import type { Metadata } from "next";
import { PanelPage } from "@/components/panel/PanelPage";
import { NoOrders, OrderTable } from "@/components/panel/OrderTable";
import { getOrders } from "@/lib/panel/queries";

export const metadata: Metadata = { title: "Siparişler — Vendora" };

export default async function OrdersPage() {
  const orders = await getOrders(100);
  return (
    <PanelPage title="Siparişler" lead="Web mağazandan ve pazaryerlerinden gelen son siparişler.">
      {orders.length ? <OrderTable orders={orders} caption="Siparişler" /> : <NoOrders />}
    </PanelPage>
  );
}
