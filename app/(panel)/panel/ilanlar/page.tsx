import type { Metadata } from "next";
import { PanelPage } from "@/components/panel/PanelPage";
import { ListingsView } from "@/components/panel/listings/ListingsView";
import { limitOf } from "@/lib/panel/limits";
import { getListings, getUsage } from "@/lib/panel/queries";

export const metadata: Metadata = { title: "İlanlar — Vendora" };

export default async function ListingsPage() {
  const [listings, usage] = await Promise.all([getListings(), getUsage()]);
  return (
    <PanelPage title="İlanlar" lead="Fotoğrafı yükle, ilanı ajan yazsın. Tüm ilanların burada.">
      <ListingsView listings={listings} used={usage.listings.used} limit={limitOf(usage.plan, "listings")} />
    </PanelPage>
  );
}
