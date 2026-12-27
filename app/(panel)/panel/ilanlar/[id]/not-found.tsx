import { EmptyState } from "@/components/panel/Notes";
import { panelRoutes } from "@/components/panel/navigation";
import { PanelPage } from "@/components/panel/PanelPage";
import { ButtonLink } from "@/components/ui/Button";

export default function ListingNotFound() {
  return (
    <PanelPage title="İlanı düzenle" lead="Aradığın ürün burada değil." own>
      <title>Ürün bulunamadı — Vendora</title>
      <EmptyState scene="search" title="Bu ürün bulunamadı">Kaldırılmış olabilir. Diğer ürünlerin ilanlar sayfasında duruyor.</EmptyState>
      <ButtonLink href={panelRoutes.listings} size="sm" className="mt-5">İlanlara dön</ButtonLink>
    </PanelPage>
  );
}
