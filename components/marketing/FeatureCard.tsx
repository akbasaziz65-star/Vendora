import type { ComponentType } from "react";
import { Card } from "@/components/ui/Card";
import { IconTile } from "./IconTile";
import type { IconTone } from "./IconTile";
import type { IconProps } from "./icons";

export type FeatureCardProps = {
  icon: ComponentType<IconProps>;
  /** Color of the icon box. */
  tone: IconTone;
  title: string;
  text: string;
  /** Position, tilt and `--enter-delay`. */
  className?: string;
};

/** Small product card around the sales card. It informs, it is not a control. */
export function FeatureCard({
  icon: Icon,
  tone,
  title,
  text,
  className,
}: FeatureCardProps) {
  return (
    // The item carries the tilt and the surface the entrance. Both need
    // `transform` and would overwrite each other on one element.
    <li className={className} data-tone={tone}>
      <Card
        variant="elevated"
        padding="none"
        // The icon stands above the text only in the narrow two column grid.
        className="h-full animate-fade-up gap-3 p-4 max-[22rem]:flex-row max-[22rem]:items-center min-[32rem]:flex-row min-[32rem]:items-center md:py-6"
      >
        <IconTile tone={tone} className="size-10">
          <Icon className="size-4.5" />
        </IconTile>
        <div>
          {/* `data-text` feeds the light copy on the dark card of the hero. */}
          <p data-text={title} className="text-md leading-snug font-semibold">
            {title}
          </p>
          <p data-text={text} className="text-2xs text-muted">
            {text}
          </p>
        </div>
      </Card>
    </li>
  );
}
