import { IconBox } from "../shared/IconBox";
import { LockIcon, PencilIcon, ShieldIcon } from "../shared/icons";
import { PointCards } from "../shared/PointCards";
import type { Point } from "../shared/PointCards";
import { SectionHeading } from "../shared/SectionHeading";
import styles from "./HowItWorks.module.css";

const points: readonly Point[] = [
  {
    title: "Yayın izni sende.",
    text: "Sen izin vermedikçe hiçbir şey yayınlanmaz. Ajan taslağı hazırlar, sen onaylarsın.",
    marker: (
      <IconBox tone="dark" className="size-11">
        <LockIcon className={`${styles.lock} size-5`} />
      </IconBox>
    ),
  },
  {
    title: "Her taslak düzenlenebilir.",
    text: "Beğenmediğin cümleyi değiştir, eksik bilgiyi ekle. İlanın son halini sen belirlersin.",
    marker: (
      <IconBox tone="accent" className="size-11">
        <PencilIcon className={`${styles.pencil} size-5`} />
      </IconBox>
    ),
  },
  {
    // States the purpose only. Storage and sharing belong in the privacy text.
    title: "Verin mağazan için.",
    text: "Ürün ve sipariş bilgilerin; ilanlarını, cevap taslaklarını ve önerilerini hazırlamak için kullanılır.",
    marker: (
      <IconBox tone="success" className="size-11">
        <ShieldIcon className={`${styles.shield} size-5`} />
      </IconBox>
    ),
  },
];

export function SellerControl() {
  return (
    <section aria-labelledby="control-title" className="container-page">
      <div className="border-t py-section">
        <SectionHeading
          id="control-title"
          eyebrow="Kontrol sende"
          title={
            <>
              Ajan hazırlar,{" "}
              <em className={styles.emphasis}>sen karar verirsin.</em>
            </>
          }
        />
        <PointCards points={points} />
      </div>
    </section>
  );
}
