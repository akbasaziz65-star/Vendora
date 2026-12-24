import type { Metadata } from "next";
import { FinalCTA } from "@/components/marketing/FinalCTA";
import { Hero } from "@/components/marketing/Hero";
import { HowItWorksSection } from "@/components/marketing/HowItWorksSection";
import { ServicesSection } from "@/components/marketing/ServicesSection";
import styles from "./Home.module.css";

export const metadata: Metadata = {
  title: "Vendora — E-ticaretin yükünü biz taşıyalım",
  description:
    "Vendora ile ürün fotoğraflarından ilan hazırla, müşteri sorularını yanıtla, stok ve fiyat uyarılarını tek yerden takip et.",
};

export default function HomePage() {
  return (
    <main id="icerik" className={styles.home}>
      <Hero />
      <ServicesSection />
      <HowItWorksSection />
      <FinalCTA />
    </main>
  );
}
