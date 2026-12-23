import type { ReactNode } from "react";
import { stepLinks, type StepId } from "@/components/product-pages/how-it-works/stepLinks";
import { Card, CardAction, CardTitle } from "@/components/ui/Card";
import { cx } from "@/lib/cx";
import { ArrowPair } from "./ArrowPair";
import styles from "./HowItWorks.module.css";
import { OrderNumber } from "./OrderNumber";
import { HeadingStage, StepsStage } from "./StepsStage";
import { PhotoScene } from "./step-scenes/PhotoScene";
import { ReviewScene } from "./step-scenes/ReviewScene";
import { StoreScene } from "./step-scenes/StoreScene";

type Step = {
  id: StepId;
  title: string;
  text: string;
  scene: ReactNode;
};

const steps: readonly Step[] = [
  {
    id: "store",
    title: "Mağazanı bağla",
    // No marketplace names until the integrations are confirmed.
    text: "Satış yaptığın pazaryerini seç, hesabını bağla. Ürünlerin ve siparişlerin Vendora’ya gelsin.",
    scene: <StoreScene />,
  },
  {
    id: "photo",
    title: "Fotoğrafı yükle",
    text: "Yeni ürününün fotoğrafını çek. Ajan başlığı, açıklamayı, kategoriyi ve anahtar kelimeleri taslak olarak yazar.",
    scene: <PhotoScene />,
  },
  {
    id: "review",
    title: "Onayla, yayınla",
    text: "Taslağı kontrol et, istediğin yeri değiştir ve yayınla. Sen izin vermedikçe hiçbir şey yayınlanmaz.",
    scene: <ReviewScene />,
  },
];

/** Target of "Nasıl çalışır" in the hero, see SectionLink for the tabIndex. */
export function HowItWorksSection() {
  return (
    <section
      id="nasil-calisir"
      tabIndex={-1}
      aria-labelledby="steps-title"
      // The jump itself shows where the focus went; a ring around the whole
      // section would only be noise.
      className="container-page shadow-none! outline-none!"
    >
      <div className="relative py-section">
        <HeadingStage className={styles.intro}>
          <i aria-hidden="true" className={styles.rule} />
          <p className={cx("eyebrow", styles.label)}>Nasıl çalışır</p>
          <h2 id="steps-title" className="headline mt-3 text-section">
            <span className={styles.mask}><span>Üç adımda</span></span>{" "}
            <em className={styles.italic}>ilk ilanın hazır.</em>
          </h2>
        </HeadingStage>

        <StepsStage className={cx("mt-10 lg:mt-12", styles.track)}>
          <ol role="list" className={styles.list}>
            {steps.map(({ id, title, text, scene }, index) => (
              <li key={id} data-arrows="" className={styles.step}>
                <Card interactive className={cx("h-full", styles.card)}>
                  <span aria-hidden="true" data-art="" className={styles.art}>{scene}</span>
                  <OrderNumber value={index + 1} className={styles.number} />
                  <CardTitle>
                    <CardAction href={`/nasil-calisir#${stepLinks[id]}`}>
                      {title}
                      <span className="sr-only"> — Örneği gör</span>
                    </CardAction>
                  </CardTitle>
                  <p className="mt-4 text-sm text-pretty text-body">{text}</p>
                  <span aria-hidden="true" className={styles.example}>
                    <span className={styles.exampleLabel}>Örneği gör</span>
                    <ArrowPair />
                  </span>
                  {/* The light that follows the pointer along the edge. */}
                  <svg aria-hidden="true" data-edge="" className={styles.edge}><path /><path /><path /></svg>
                </Card>
              </li>
            ))}
          </ol>
          {/* Two ropes for three cards, drawn by stepRopes.ts. */}
          <svg aria-hidden="true" className={styles.ropes}>
            {[0, 1].map((rope) => (
              <g key={rope} data-rope="">
                <path />
                <circle r="3.6" /><circle r="3.6" />
                <ellipse rx="5.5" ry="5.5" />
              </g>
            ))}
          </svg>
        </StepsStage>
      </div>
    </section>
  );
}
