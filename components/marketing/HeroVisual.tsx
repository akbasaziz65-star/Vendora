import { HeroStage } from "./HeroStage";
import { FeatureCard } from "./FeatureCard";
import styles from "./Hero.module.css";
import { HeroDecorations } from "./HeroDecorations";
import { SalesCard } from "./SalesCard";
import { features } from "./heroData";

/**
 * Sales card with the four small cards: a ring from 768px on, a grid under the
 * sales card below that. The order in the markup is the reading order.
 */
export function HeroVisual() {
  return (
    <HeroStage>
      <HeroDecorations />
      <SalesCard className={styles.salesCard} />
      <ul
        aria-label="Vendora ajanının üstlendiği işler"
        className="mt-5 grid gap-3 min-[22rem]:grid-cols-2 md:mt-0"
      >
        {features.map(({ slot, ...feature }) => (
          <FeatureCard key={slot} {...feature} className={styles[slot]} />
        ))}
      </ul>
    </HeroStage>
  );
}
