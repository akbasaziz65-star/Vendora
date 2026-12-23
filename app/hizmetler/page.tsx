import type { Metadata } from "next";
import { services } from "@/components/marketing/servicesData";
import { ArrowLeftIcon, ArrowRightIcon } from "@/components/marketing/icons";
import styles from "@/components/product-pages/services/Services.module.css";
import { ServicesGrid } from "@/components/product-pages/services/ServicesGrid";
import { WhyVendora } from "@/components/product-pages/services/WhyVendora";
import { MarketingPageShell } from "@/components/product-pages/shared/MarketingPageShell";
import { PageCTA } from "@/components/product-pages/shared/PageCTA";
import { PageHeading } from "@/components/product-pages/shared/PageHeading";
import { signupItem } from "@/components/site/navigation";
import { ButtonLink } from "@/components/ui/Button";

export const metadata: Metadata = {
  title: "Hizmetler — Vendora",
  description:
    "Fotoğraftan ürün ilanı, müşteri sorularına taslak cevap, stok ve fiyat uyarıları, haftalık satış özeti. Her hizmetin nasıl çalıştığını gör.",
};

export default function ServicesPage() {
  return (
    <MarketingPageShell>
      <div className="container-page pt-7 pb-section lg:pt-12">
        <PageHeading
          eyebrow="Hizmetler"
          title={
            <>
              Satıcının tekrar eden işleri,{" "}
              <em className={styles.emphasis}>
                tek bir ajanda.
                <svg viewBox="0 0 300 18" fill="none" preserveAspectRatio="none" aria-hidden="true">
                  <path d="M4 14C69 2 210 2 296 9Q272 10 250 15" pathLength="1" />
                </svg>
              </em>
            </>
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
        title={
          <>
            Hangi işten{" "}
            <em className="inline-block">kurtulmak istiyorsun?</em>
          </>
        }
        text="Bir hizmetle başla, gerisini ihtiyacın oldukça aç."
      >
        <ButtonLink href={signupItem.href} className={styles.signup} trailingIcon={<ArrowRightIcon />} iconMotion="forward">
          {signupItem.label}
        </ButtonLink>
        <ButtonLink href="/" variant="secondary" className={styles.home} leadingIcon={<ArrowLeftIcon />}>
          Ana sayfaya dön
        </ButtonLink>
      </PageCTA>
    </MarketingPageShell>
  );
}
