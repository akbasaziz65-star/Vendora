import type { Metadata } from "next";
import { FinalCTA } from "@/components/marketing/FinalCTA";
import { FooterMotion } from "@/components/marketing/FooterMotion";
import { Hero } from "@/components/marketing/Hero";
import { HowItWorksSection } from "@/components/marketing/HowItWorksSection";
import { ServicesSection } from "@/components/marketing/ServicesSection";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteHeader } from "@/components/site/SiteHeader";
import styles from "./Home.module.css";

export const metadata: Metadata = {
  title: "Vendora — E-ticaretin yükünü biz taşıyalım",
  description:
    "Vendora ile ürün fotoğraflarından ilan hazırla, müşteri sorularını yanıtla, stok ve fiyat uyarılarını tek yerden takip et.",
};

export default function HomePage() {
  return (
    <>
      <div className="m-frame rounded-xl bg-ground">
        <SiteHeader entrance />
        <main className={styles.home}>
          <Hero />
          <ServicesSection />
          <HowItWorksSection />
          <FinalCTA />
        </main>
      </div>
      <FooterMotion>
        <SiteFooter />
      </FooterMotion>
    </>
  );
}
