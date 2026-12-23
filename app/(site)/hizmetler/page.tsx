import type { Metadata } from "next";
import { services } from "@/components/marketing/servicesData";
import { ArrowLeftIcon } from "@/components/marketing/icons";
import styles from "@/components/product-pages/services/Services.module.css";
import { ServicesGrid } from "@/components/product-pages/services/ServicesGrid";
import { WhyVendora } from "@/components/product-pages/services/WhyVendora";
import { PageCTA } from "@/components/product-pages/shared/PageCTA";
import { PageHeading } from "@/components/product-pages/shared/PageHeading";
import { PageMain } from "@/components/product-pages/shared/PageMain";
import { SignupWaveLink } from "@/components/product-pages/shared/SignupWaveLink";
import { HeaderStroke } from "@/components/site/HeaderStroke";
import { ButtonLink } from "@/components/ui/Button";

export const metadata: Metadata = {
  title: "Hizmetler — Vendora",
  description:
    "Fotoğraftan ürün ilanı, müşteri sorularına taslak cevap, stok ve fiyat uyarıları, haftalık satış özeti. Her hizmetin nasıl çalıştığını gör.",
};

export default function ServicesPage() {
  return (
    <PageMain>
      <div className="container-page pt-7 pb-section lg:pt-12">
        <PageHeading
          eyebrow="Hizmetler"
          title="Satıcının tekrar eden işleri,"
          accent="tek bir ajanda."
          accentClassName={styles.emphasis}
          mark={
            <svg viewBox="0 0 300 18" fill="none" preserveAspectRatio="none" aria-hidden="true" data-underline="">
              <path d="M4 14C69 2 210 2 296 9Q272 10 250 15" pathLength="1" />
            </svg>
          }
          lead="Her kart bir hizmet. Üstüne tıkla; nasıl çalıştığını ve klasik araçlardan farkını gör."
        />
        <div className="mt-10 lg:mt-12">
          <ServicesGrid services={services} />
        </div>
      </div>
      <WhyVendora />
      <PageCTA
        id="services-cta-title"
        title="Hangi işten"
        accent="kurtulmak istiyorsun?"
        text="Bir hizmetle başla, gerisini ihtiyacın oldukça aç."
      >
        <SignupWaveLink />
        <ButtonLink href="/" variant="secondary" className={styles.home} leadingIcon={<ArrowLeftIcon />}>
          Ana sayfaya dön
          <HeaderStroke variant="signup" />
        </ButtonLink>
      </PageCTA>
    </PageMain>
  );
}
