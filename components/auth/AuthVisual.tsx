import { CustomerAvatars } from "@/components/marketing/CustomerAvatars";
import { FeatureCard } from "@/components/marketing/FeatureCard";
import { HeroSeal } from "@/components/marketing/HeroDecorations";
import { SalesCard } from "@/components/marketing/SalesCard";
import { features } from "@/components/marketing/heroData";
import { Card } from "@/components/ui/Card";
import { cx } from "@/lib/cx";
import styles from "./Auth.module.css";

/**
 * Product visual beside the form, built from the cards of the home page in an
 * arrangement of its own. It repeats what the home page says in words, so
 * screen readers skip it.
 */
export function AuthVisual({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cx(
        styles.surface,
        "grid place-content-center overflow-hidden rounded-xl bg-accent-soft",
        className,
      )}
    >
      <HeroSeal
        className={cx(
          styles.seal,
          "absolute top-5 right-5 [--enter-delay:140ms]",
        )}
      />

      <p className={cx(styles.headline, "headline animate-fade-up text-center")}>
        Daha az kaos.
        <em className="block">Sana daha çok zaman.</em>
      </p>

      <div className={styles.stage}>
        <svg
          viewBox="0 0 714 252"
          preserveAspectRatio="none"
          fill="none"
          className={cx(
            styles.orbits,
            "animate-scale-in stroke-decor/35 [--enter-delay:140ms]",
          )}
        >
          <ellipse
            pathLength="1"
            cx="357"
            cy="126"
            rx="357"
            ry="126"
            vectorEffect="non-scaling-stroke"
          />
          <ellipse
            pathLength="1"
            cx="357"
            cy="126"
            rx="280"
            ry="100"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
        <SalesCard
          className={cx(
            styles.salesCard,
            "animate-fade-up [--enter-delay:80ms]",
          )}
        />
        <ul>
          {features.map(({ slot, ...feature }) => (
            <FeatureCard key={slot} {...feature} className={styles[slot]} />
          ))}
        </ul>
      </div>

      <div className={styles.customers}>
        <Card
          variant="elevated"
          padding="sm"
          className="animate-fade-up [--enter-delay:280ms]"
        >
          <CustomerAvatars />
          <p className="mt-4 leading-snug font-medium">
            Müşteri soruları,{" "}
            <em className="text-title leading-none font-normal">cevaplı.</em>
          </p>
        </Card>
      </div>
      <span className={styles.shutter} />
    </div>
  );
}
