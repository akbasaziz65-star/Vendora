import type { Metadata } from "next";
import { PanelPage } from "@/components/panel/PanelPage";
import { AlertsView } from "@/components/panel/alerts/AlertsView";
import { getShop } from "@/lib/panel/queries";

export const metadata: Metadata = { title: "Uyarılar — Vendora" };

export default async function AlertsPage() {
  const { sample } = await getShop();
  return (
    <PanelPage title="Uyarılar" lead="Stok ve fiyat sorunları büyümeden önce. Her uyarının yanında ajanın önerisi var.">
      <AlertsView sample={sample} />
    </PanelPage>
  );
}
