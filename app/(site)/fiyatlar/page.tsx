import type { Metadata } from "next";
import { PlanComparison } from "@/components/product-pages/pricing/PlanComparison";
import { PlanLink } from "@/components/product-pages/pricing/PlanLink";
import styles from "@/components/product-pages/pricing/Pricing.module.css";
import { PricingPlans } from "@/components/product-pages/pricing/PricingPlans";
import { paymentFaq } from "@/components/product-pages/pricing/paymentFaq";
import { FAQSection } from "@/components/product-pages/shared/FAQSection";
import { PageCTA } from "@/components/product-pages/shared/PageCTA";
import { PageHeading } from "@/components/product-pages/shared/PageHeading";
import { PageMain } from "@/components/product-pages/shared/PageMain";

export const metadata: Metadata = {
  title: "Fiyatlar — Vendora",
  description:
    "Vendora’nın Ücretsiz, Başlangıç ve Pro paketlerini karşılaştır. Aylık ilan, müşteri cevabı ve mağaza sayılarını yan yana gör.",
};

export default function PricingPage() {
  return (
    <PageMain>
      <div className="container-page pt-7 pb-section lg:pt-12">
        <PageHeading
          align="center"
          eyebrow="Fiyatlar"
          title="Satışın büyüdükçe"
          accent="büyüyen paket."
          accentClassName={styles.emphasis}
          lead="Ücretsiz başla. Ajanın senin için yazdığı ilan ve cevap sayısı arttıkça paketini yükselt."
        />
        <PricingPlans />
        <p className="mt-6 text-center text-sm text-muted">
          Ödeme henüz açık değil. Şimdilik her yeni hesap Ücretsiz paketle açılır.
        </p>
      </div>
      <PlanComparison />
      <FAQSection
        id="payment-faq-title"
        title="Ödeme"
        accent="hakkında."
        items={paymentFaq}
      />
      <PageCTA
        id="pricing-cta-title"
        tone="dark"
        title="Önce dene,"
        accent="sonra karar ver."
        text="Ücretsiz pakette kart bilgisi istenmez."
      >
        <PlanLink variant="onDark" />
      </PageCTA>
    </PageMain>
  );
}
