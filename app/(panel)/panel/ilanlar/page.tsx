import type { Metadata } from "next";
import { PanelPage } from "@/components/panel/PanelPage";
import { ListingsView } from "@/components/panel/listings/ListingsView";
import { photoWriter } from "@/lib/ai/config";
import { limitOf } from "@/lib/panel/limits";
import { getListings, getUsage } from "@/lib/panel/queries";

export const metadata: Metadata = { title: "İlanlar — Vendora" };

/** Seconds. With new tries the agent needs up to 90 for a photo, see lib/ai/openrouter.ts. */
export const maxDuration = 100;

export default async function ListingsPage({ searchParams }: PageProps<"/panel/ilanlar">) {
  const [listings, usage, { kaldirildi }] = await Promise.all([getListings(), getUsage(), searchParams]);
  return (
    <PanelPage title="İlanlar" lead="Fotoğrafı yükle, ilanı ajan yazsın. Tüm ilanların burada.">
      <ListingsView
        listings={listings}
        used={usage.listings.used}
        limit={limitOf(usage.plan, "listings")}
        // Only whether there is a key, never the key.
        connected={Boolean(photoWriter)}
        removed={kaldirildi === "1"}
      />
    </PanelPage>
  );
}
