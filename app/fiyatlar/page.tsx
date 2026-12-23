import type { Metadata } from "next";
import { PlanComparison } from "@/components/product-pages/pricing/PlanComparison";
import { PlanLink } from "@/components/product-pages/pricing/PlanLink";
import styles from "@/components/product-pages/pricing/Pricing.module.css";
import { PricingPlans } from "@/components/product-pages/pricing/PricingPlans";
import { paymentFaq } from "@/components/product-pages/pricing/paymentFaq";
import { FAQSection } from "@/components/product-pages/shared/FAQSection";
import { MarketingPageShell } from "@/components/product-pages/shared/MarketingPageShell";
import { PageCTA } from "@/components/product-pages/shared/PageCTA";
import { PageHeading } from "@/components/product-pages/shared/PageHeading";

export const metadata: Metadata = {
  title: "Fiyatlar — Vendora",
  description:
    "Vendora’nın Ücretsiz, Başlangıç ve Pro paketlerini karşılaştır. Aylık ilan, müşteri cevabı ve mağaza sayılarını yan yana gör.",
};

export default function PricingPage() {
  return (
    <MarketingPageShell>
      <div className="container-page pt-7 pb-section lg:pt-12">
        <PageHeading
          align="center"
          eyebrow="Fiyatlar"
          title={
            <span className={styles.headline}>
              Satışın büyüdükçe <em>büyüyen paket.</em>
            </span>
          }
          lead="Ücretsiz başla. Ajanın senin için yazdığı ilan ve cevap sayısı arttıkça paketini yükselt."
        />
        <PricingPlans />
      </div>
      <PlanComparison />
      <div className={styles.faq}>
        <FAQSection
          id="payment-faq-title"
          title={
            <>
              Ödeme <em className={styles.emphasis}>hakkında.</em>
            </>
          }
          items={paymentFaq}
        />
      </div>
      <PageCTA
        id="pricing-cta-title"
        tone="dark"
        title={
          <>
            Önce dene, <em className={styles.emphasis}>sonra karar ver.</em>
          </>
        }
        text="Ücretsiz pakette kart bilgisi istenmez."
      >
        <PlanLink variant="onDark" />
      </PageCTA>
    </MarketingPageShell>
  );
}
