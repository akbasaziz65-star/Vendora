import type { Metadata } from "next";
import { ArrowRightIcon } from "@/components/marketing/icons";
import styles from "@/components/product-pages/how-it-works/HowItWorks.module.css";
import { PhotoPreview } from "@/components/product-pages/how-it-works/PhotoPreview";
import { ProcessDiagram } from "@/components/product-pages/how-it-works/ProcessDiagram";
import { ReviewPreview } from "@/components/product-pages/how-it-works/ReviewPreview";
import { SellerControl } from "@/components/product-pages/how-it-works/SellerControl";
import { StepDemo } from "@/components/product-pages/how-it-works/StepDemo";
import type { DemoStep } from "@/components/product-pages/how-it-works/StepDemo";
import { StorePreview } from "@/components/product-pages/how-it-works/StorePreview";
import { howItWorksFaq } from "@/components/product-pages/how-it-works/howItWorksFaq";
import { FAQSection } from "@/components/product-pages/shared/FAQSection";
import { MarketingPageShell } from "@/components/product-pages/shared/MarketingPageShell";
import { PageCTA } from "@/components/product-pages/shared/PageCTA";
import { PageHeading } from "@/components/product-pages/shared/PageHeading";
import { signupItem } from "@/components/site/navigation";
import { ButtonLink } from "@/components/ui/Button";

export const metadata: Metadata = {
  title: "Nasıl çalışır — Vendora",
  description:
    "Mağazanı bağla, ürün fotoğrafını yükle, taslağı kontrol edip onayla. Vendora’nın fotoğraftan ilana giden üç adımını örnek ekranlarla gör.",
};

const steps: readonly DemoStep[] = [
  {
    id: "store",
    title: "Mağazanı bağla",
    text: "Satış yaptığın pazaryerlerini seç.",
    preview: <StorePreview />,
  },
  {
    id: "photo",
    title: "Fotoğrafı yükle",
    text: "Ajan ürünü tanır, ilanı yazar.",
    preview: <PhotoPreview />,
  },
  {
    id: "review",
    title: "Onayla, yayınla",
    text: "Taslağı kontrol et, kararını ver.",
    preview: <ReviewPreview />,
  },
];

export default function HowItWorksPage() {
  return (
    <MarketingPageShell>
      <div className="container-page pt-7 pb-section lg:pt-12">
        <PageHeading
          eyebrow="Nasıl çalışır"
          title={
            <>
              Fotoğraftan ilana,{" "}
              <em className={styles.emphasis}>
                üç adımda.
                <span aria-hidden="true" className={styles.underline}>
                  <span /><span /><span />
                </span>
              </em>
            </>
          }
          lead="Bir adıma tıkla, o adımda ekranda ne gördüğünü izle. Teknik bilgi gerekmez; kararı sen verirsin."
        />
        <section aria-labelledby="demo-title" className="mt-10 lg:mt-12">
          <h2 id="demo-title" className="sr-only">
            Adım adım örnek ekranlar
          </h2>
          <StepDemo steps={steps} />
        </section>
      </div>
      <ProcessDiagram />
      <SellerControl />
      <div className={styles.faq}>
        <FAQSection
          id="how-faq-title"
          title={
            <>
              Aklına <em className="inline-block">takılanlar.</em>
            </>
          }
          items={howItWorksFaq}
        />
      </div>
      <PageCTA
        id="how-cta-title"
        title={
          <>
            İlk ilanını <em className={styles.emphasis}>birlikte yazalım.</em>
          </>
        }
        text="Bir ürün fotoğrafıyla başla. Ajan taslağı hazırlar, sen onaylarsın."
      >
        <ButtonLink href={signupItem.href} className={styles.signup} trailingIcon={<ArrowRightIcon />}>
          {signupItem.label}
        </ButtonLink>
        <ButtonLink href="/fiyatlar" variant="secondary" className={styles.pricing}>
          Fiyatları gör
        </ButtonLink>
      </PageCTA>
    </MarketingPageShell>
  );
}
