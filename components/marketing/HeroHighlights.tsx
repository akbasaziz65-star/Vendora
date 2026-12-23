import type { ReactNode } from "react";
import { Card } from "@/components/ui/Card";
import { CustomerAvatars } from "./CustomerAvatars";
import styles from "./Hero.module.css";
import { CameraIcon } from "./icons";

/**
 * The two larger cards: beside the headline from 1024px on, side by side under
 * the visual on tablets. Phones leave them out, because the small cards already
 * name both features there.
 */
export function HeroHighlights() {
  return (
    <ul
      aria-label="Öne çıkan özellikler"
      className="mt-10 grid grid-cols-2 gap-5 max-md:hidden lg:mt-0"
    >
      <HighlightCard
        className={styles.highlightLeft}
        media={
          <span className={`${styles.cameraTile} grid size-9 place-items-center rounded-md bg-accent-soft`}>
            <CameraIcon className="size-4.5" />
          </span>
        }
        title="Fotoğraftan ilan taslağına."
        text="Fotoğrafı yükle; başlık, açıklama ve kategori hazır."
      />
      <HighlightCard
        className={styles.highlightRight}
        media={<CustomerAvatars />}
        title={
          <>
            Müşteri soruları,{" "}
            <em className="text-title leading-none font-normal">cevaplı.</em>
          </>
        }
        text="Ajan taslak cevabı yazar, sen tek tıkla onaylarsın."
      />
    </ul>
  );
}

function HighlightCard({
  media,
  title,
  text,
  className,
}: {
  media: ReactNode;
  title: ReactNode;
  text: string;
  className?: string;
}) {
  return (
    <li className={className}>
      <Card variant="elevated" padding="sm" className={`${styles.highlight} h-full animate-fade-up`}>
        {media}
        <p className="mt-5 leading-snug font-medium">{title}</p>
        <p className="mt-2 text-xs text-muted">{text}</p>
      </Card>
    </li>
  );
}
