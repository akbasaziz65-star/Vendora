import type { Metadata } from "next";
import { PanelPage } from "@/components/panel/PanelPage";
import { ClearSample } from "@/components/panel/settings/ClearSample";
import { SettingsForm } from "@/components/panel/settings/SettingsForm";
import { getShop } from "@/lib/panel/queries";
import { getSeller } from "@/lib/panel/session";

export const metadata: Metadata = { title: "Ayarlar — Vendora" };

export default async function SettingsPage() {
  const [{ name, storeName, email }, { sample }] = await Promise.all([getSeller(), getShop()]);
  return (
    <PanelPage own title="Ayarlar" lead="Profilin, ajanın nasıl çalışacağı ve bildirimler.">
      <SettingsForm fullName={name} storeName={storeName} email={email} />
      <ClearSample sample={sample} />
    </PanelPage>
  );
}
