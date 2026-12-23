import { OrderNumber } from "@/components/marketing/OrderNumber";
import { PointCards } from "../shared/PointCards";
import type { Point } from "../shared/PointCards";
import { SectionHeading } from "../shared/SectionHeading";
import styles from "./Services.module.css";

const reasons: readonly Omit<Point, "marker">[] = [
  {
    title: "İşi yapar, sadece taşımaz.",
    text: "Verini bir yerden bir yere aktarmakla kalmaz. İlanı yazar, cevabı hazırlar, öneriyi verir.",
  },
  {
    title: "Son söz sende.",
    text: "Ajan taslağı hazırlar, sen düzeltir ve karar verirsin. Sen izin vermedikçe hiçbir şey yayınlanmaz.",
  },
  {
    title: "Küçük satıcı için yapıldı.",
    text: "Kurulum ekibine ya da teknik bilgiye ihtiyaç duymadan kullanman için tasarlandı. Fotoğraf yükleyebiliyorsan başlayabilirsin.",
  },
];

export function WhyVendora() {
  return (
    <section aria-labelledby="why-title" className={`container-page ${styles.why}`}>
      <div className="border-t py-section">
        <SectionHeading
          id="why-title"
          eyebrow="Neden Vendora"
          title={
            <>
              Diğer çözümlerden <em className="inline-block">farkımız.</em>
            </>
          }
        />
        <PointCards
          points={reasons.map((reason, index) => ({
            ...reason,
            // The design uses larger numbers here than on the home page.
            marker: <OrderNumber value={index + 1} className={`${styles.number} text-[2.5rem]!`} />,
          }))}
        />
      </div>
    </section>
  );
}
