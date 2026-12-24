import type { Metadata } from "next";
import { PanelPage } from "@/components/panel/PanelPage";
import { StoresView } from "@/components/panel/stores/StoresView";
import { limitOf, planOf } from "@/lib/panel/limits";
import { getShop } from "@/lib/panel/queries";

export const metadata: Metadata = { title: "Bağlı mağazalar — Vendora" };

export default async function StoresPage() {
  const { plan: id, sample } = await getShop();
  const plan = planOf(id);
  return (
    <PanelPage title="Bağlı mağazalar" lead="Vendora’nın okuyup yayınlayabildiği pazaryeri hesapların.">
      <StoresView sample={sample} plan={plan.name} limit={limitOf(plan.id, "stores")} />
    </PanelPage>
  );
}
