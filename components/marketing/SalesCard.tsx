import type { ComponentPropsWithRef } from "react";
import { Logo } from "@/components/site/Logo";
import { Card, CardHeader } from "@/components/ui/Card";
import { SalesChart } from "./SalesChart";
import { sampleSales } from "./heroData";

/** Dark card in the middle of the hero, with sample figures only. */
export function SalesCard(
  props: Omit<ComponentPropsWithRef<"figure">, "children">,
) {
  const total = `₺\u00a0${sampleSales.today.toLocaleString("tr-TR")}`;
  return (
    <figure {...props}>
      <figcaption className="sr-only">
        Örnek satış kartı. Değerler gerçek bir mağazaya ait değil.
      </figcaption>
      <Card
        variant="dark"
        padding="none"
        // The largest surface of the group takes the large corner (28px).
        className="rounded-xl! p-6 shadow-hero"
      >
        <CardHeader>
          <Logo variant="symbol" tone="light" size="sm" aria-hidden />
          <span className="rounded-full bg-shell px-3 py-1 text-2xs text-on-dark">
            Örnek
          </span>
        </CardHeader>
        <p className="text-xs text-on-dark-muted">Bugünkü satış</p>
        <p className="text-figure tracking-[-0.5px] tabular-nums">
          <span className="sr-only">{total}</span>
          <span aria-hidden="true" data-sales-total={sampleSales.today}>
            {total}
          </span>
        </p>
        <SalesChart className="mt-10" />
      </Card>
    </figure>
  );
}
