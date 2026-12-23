import { CustomerAvatars } from "@/components/marketing/CustomerAvatars";
import { FeatureCard } from "@/components/marketing/FeatureCard";
import { HeroSeal } from "@/components/marketing/HeroDecorations";
import { SalesCard } from "@/components/marketing/SalesCard";
import { features } from "@/components/marketing/heroData";
import { Card } from "@/components/ui/Card";
import { cx } from "@/lib/cx";
import styles from "./AuthVisual.module.css";
import { SheetArt } from "./SheetArt";

/**
 * Product visual beside the form, built from the cards of the home page in an
 * arrangement of its own. It repeats what the home page says in words, so
 * screen readers skip it.
 *
 * At rest the panel is a plain box. During a page change its place is taken by
 * the elastic sheet, which may stretch over the edge of the box. The `data-`
 * names are the layers that panelMotion, deckMotion and lookMotion move; their
 * entrances run on the elements inside.
 */
export function AuthVisual({ className }: { className?: string }) {
  return (
    <div aria-hidden="true" data-panel="" className={cx(styles.panel, className)}>
      <span data-shade="" className={cx(styles.shade, "rounded-xl shadow-hero")} />
      <SheetArt
        id="auth-panel"
        backClass="fill-info"
        className={cx(styles.sheet, "text-accent-soft")}
      >
        {/* Two reflections, high enough for every screen. */}
        <g data-beam="" className="fill-white">
          <path d="M-304 2200 1-200h150L-154 2200z" />
          <path d="M-132 2200 173-200h26L-106 2200z" />
        </g>
      </SheetArt>

      <div className="relative grid h-full place-content-center overflow-hidden rounded-xl">
        <div data-seal="" className={cx(styles.seal, "absolute top-5 right-5")}>
          <HeroSeal className="[--enter-delay:140ms]" />
        </div>

        <p
          data-headline=""
          className={cx(styles.headline, "headline animate-fade-up text-center")}
        >
          Daha az kaos.
          <em className="block">Sana daha çok zaman.</em>
        </p>

        <div data-stage="" className={styles.stage}>
          <div data-far="" className="absolute inset-0">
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
          </div>
          <div data-sales="" className={styles.sales}>
            <SalesCard className={styles.salesCard} />
          </div>
          <ul>
            {features.map(({ slot, ...feature }) => (
              <FeatureCard key={slot} {...feature} className={styles[slot]} />
            ))}
          </ul>
        </div>

        <div data-near="" className={styles.customers}>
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
      </div>
    </div>
  );
}
