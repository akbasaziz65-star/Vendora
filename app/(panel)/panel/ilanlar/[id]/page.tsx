import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ListingEditor } from "@/components/panel/listings/ListingEditor";
import { PanelPage } from "@/components/panel/PanelPage";
import { getListing } from "@/lib/panel/queries";

export const metadata: Metadata = { title: "İlanı düzenle — Vendora" };

export default async function ListingPage({ params }: PageProps<"/panel/ilanlar/[id]">) {
  const { id } = await params;
  // Anything else would be an error of the database, not a missing product.
  const listing = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(id) ? await getListing(id) : undefined;
  if (!listing) notFound();
  return (
    <PanelPage title="İlanı düzenle" lead="Fotoğraf, metin, fiyat ve pazaryeri senin elinde. Sen izin vermedikçe hiçbir şey yayınlanmaz.">
      <ListingEditor key={listing.id} listing={listing} />
    </PanelPage>
  );
}
