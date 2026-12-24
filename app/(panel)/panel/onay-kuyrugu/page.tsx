import type { Metadata } from "next";
import { PanelPage } from "@/components/panel/PanelPage";
import { QueueView } from "@/components/panel/queue/QueueView";

export const metadata: Metadata = { title: "Onay kuyruğu — Vendora" };

export default async function QueuePage({ searchParams }: PageProps<"/panel/onay-kuyrugu">) {
  const { taslak } = await searchParams;
  return (
    <PanelPage title="Onay kuyruğu" lead="Ajanın hazırladıkları senin onayını bekliyor. Sen izin vermedikçe hiçbir şey yayınlanmaz.">
      <QueueView first={typeof taslak === "string" ? taslak : undefined} />
    </PanelPage>
  );
}
