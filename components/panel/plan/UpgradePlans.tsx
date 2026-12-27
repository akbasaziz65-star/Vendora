"use client";

import { useState } from "react";
import type { CSSProperties } from "react";
import { CheckIcon } from "@/components/marketing/icons";
import { Reveal } from "@/components/marketing/Reveal";
import { order } from "@/components/marketing/service-previews/order";
import { planHighlights, plans, type PlanId } from "@/components/product-pages/pricing/pricingData";
import { Button, ButtonLink } from "@/components/ui/Button";
import { cx } from "@/lib/cx";
import { ArrowUpIcon } from "../icons";
import { Metric } from "../Metric";
import { Outcome } from "../Notes";
import { CardLine, PlanDeck } from "./PlanDeck";
import styles from "./Plans.module.css";

/** The plans above the current one. Payment is closed, so a button only says so. */
export function UpgradePlans({ current }: { current: PlanId }) {
  const upgrades = plans.slice(plans.findIndex((plan) => plan.id === current) + 1);
  const [asked, setAsked] = useState<PlanId>();

  return (
    <section aria-labelledby="yukselt" className="mt-4 rounded-xl bg-card p-5 md:p-6">
      <h2 id="yukselt" className="text-title font-semibold">
        {upgrades.length ? "Paketini yükselt" : "En kapsamlı pakettesin"}
      </h2>
      {upgrades.length > 0 && (
        <>
          <p className="mt-1 text-ui text-muted">Ödeme henüz açık değil. Fiyatlar bilgi içindir, paketin değişmez.</p>
          <PlanDeck className={cx(styles.deck, "mt-4 grid gap-4 md:auto-cols-fr md:grid-flow-col")}>
            {upgrades.map((plan, index) => {
              const { id, name, audience, prices, featured } = plan;
              return (
                <Reveal
                  as="li"
                  key={id}
                  data-plan={id}
                  data-featured={featured ? "" : undefined}
                  style={{ "--place": index } as CSSProperties}
                  className={cx(styles.card, "relative flex min-w-0 flex-col items-start rounded-lg border bg-card p-5")}
                >
                  <h3 className="font-semibold">{name}</h3>
                  <p className="text-ui text-muted">{audience}</p>
                  <p className={cx(styles.price, "mt-3")}>
                    <span className="text-2xl font-semibold"><Metric value={prices.monthly.amount} delay={220 + index * 110} /></span>{" "}
                    <span className="text-sm text-muted">{prices.monthly.unit}</span>
                  </p>
                  <ul className={cx(styles.features, "mt-4 mb-5 grid w-full flex-1 content-start gap-3 border-t pt-4 text-ui")}>
                    {planHighlights(plan)
                      .filter(({ included }) => included)
                      .map(({ text }, line) => (
                        <li key={text} style={order(line)} className="flex gap-3">
                          <span aria-hidden="true" className={cx(styles.mark, "grid size-5 shrink-0 place-items-center rounded-full bg-success text-success-ink")}>
                            <CheckIcon className="size-3" strokeWidth="2.5" />
                          </span>
                          <span className="min-w-0">{text}</span>
                        </li>
                      ))}
                  </ul>
                  <Button
                    size="sm"
                    variant={index === 0 ? "primary" : "secondary"}
                    fullWidth
                    className={styles.upgrade}
                    trailingIcon={<span className={styles.up}><ArrowUpIcon /><ArrowUpIcon /></span>}
                    onClick={() => setAsked(id)}
                  >
                    {name} paketine yükselt
                  </Button>
                  {/* Under its own button, so it is in view on a narrow screen too. */}
                  <Outcome
                    failed
                    text={asked === id ? `${name} paketine geçiş henüz açılmadı. Paketin değişmedi, ücret alınmadı.` : undefined}
                    className="mt-3 w-full"
                  />
                  <CardLine />
                </Reveal>
              );
            })}
          </PlanDeck>
        </>
      )}
      <ButtonLink href="/fiyatlar" size="sm" variant="secondary" className="mt-4">Paketleri karşılaştır</ButtonLink>
    </section>
  );
}
