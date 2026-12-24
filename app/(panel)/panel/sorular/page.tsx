import type { Metadata } from "next";
import { PanelPage } from "@/components/panel/PanelPage";
import { QuestionsView } from "@/components/panel/queue/QuestionsView";

export const metadata: Metadata = { title: "Müşteri soruları — Vendora" };

export default function QuestionsPage() {
  return (
    <PanelPage title="Müşteri soruları" lead="Pazaryerlerinden gelen sorular ve ajanın hazırladığı cevaplar.">
      <QuestionsView />
    </PanelPage>
  );
}
