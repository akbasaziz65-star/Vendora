import type { ReactNode } from "react";
import { Reveal } from "@/components/marketing/Reveal";
import { Card, CardTitle } from "@/components/ui/Card";

export type Point = {
  title: string;
  text: string;
  /** Number or icon box at the start of the card. */
  marker: ReactNode;
};

/** Three equal cards under a section heading. They inform and do not react. */
export function PointCards({ points }: { points: readonly Point[] }) {
  return (
    <ul className="mt-10 grid gap-4 lg:mt-12 lg:grid-cols-3">
      {points.map(({ title, text, marker }) => (
        <Reveal
          as="li"
          key={title}
          delay={50}
          className="grid animate-fade-up"
        >
          {/* On tablets a card is as wide as the page, so the marker stands
              beside the text instead of above it. */}
          <Card className="gap-5 sm:max-lg:flex-row sm:max-lg:items-start">
            <div className="flex sm:max-lg:w-16">{marker}</div>
            <div className="min-w-0">
              <CardTitle>{title}</CardTitle>
              <p className="mt-3 text-sm text-pretty text-body">{text}</p>
            </div>
          </Card>
        </Reveal>
      ))}
    </ul>
  );
}
