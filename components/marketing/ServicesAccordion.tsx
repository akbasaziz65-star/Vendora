"use client";

import type { CSSProperties } from "react";
import { cx } from "@/lib/cx";
import { OrderNumber } from "./OrderNumber";
import { ServiceBadge } from "./ServiceBadge";
import { InlinePreview } from "./ServicePreview";
import { ServiceSymbol } from "./ServiceSymbol";
import { attachServiceMotion } from "./serviceMotion";
import styles from "./ServicesAccordion.module.css";
import { CheckIcon, ClockIcon, PlusIcon } from "./icons";
import type { Service } from "./servicesData";

type Props = {
  services: readonly Service[];
  /** Small screens: the preview sits inside the open row. */
  inline: boolean;
  openId: string | null;
  /** False before the entrance and while the section is off the screen. */
  play: boolean;
  onSelect: (id: string) => void;
};

/** Renders only on a selection. Everything that moves is in serviceMotion.ts. */
export function ServicesAccordion({ services, openId, play, onSelect, inline }: Props) {
  return (
    <div ref={attachServiceMotion} className={styles.list} data-play={play}>
      <div data-surface="" aria-hidden="true" className={styles.surface}><div /></div>
      <ul>
        {services.map((service, index) => (
          <ServiceItem
            key={service.id}
            service={service}
            index={index}
            open={service.id === openId}
            inline={inline}
            play={play}
            onToggle={() => onSelect(service.id)}
          />
        ))}
      </ul>
      <div aria-hidden="true" data-line="" className={styles.line}><span /><i /></div>
    </div>
  );
}

function ServiceItem({
  service: { id, title, status, summary, description, benefit },
  index, open, onToggle, inline, play,
}: {
  service: Service;
  index: number;
  open: boolean;
  onToggle: () => void;
  inline: boolean;
  play: boolean;
}) {
  const detailsId = `service-${id}`;
  const BenefitIcon = status === "soon" ? ClockIcon : CheckIcon;

  return (
    <li
      data-open={open}
      style={{ "--index": index } as CSSProperties}
      className={cx(styles.item, "relative border-b pb-6 md:pb-7", open && styles.open)}
    >
      <div data-row="" className={cx(styles.row,
        "relative grid grid-cols-[1fr_auto] items-start gap-x-4 gap-y-3 pt-6 min-[22rem]:grid-cols-[auto_1fr_auto] md:pt-7",
      )}>
        <span aria-hidden="true" className={cx(styles.number, "min-[22rem]:w-6 md:w-16")}>
          <span className={styles.digits}><OrderNumber value={index + 1} /></span>
          <ServiceSymbol id={id} className={styles.symbol} />
        </span>
        <div className="max-[22rem]:order-1 max-[22rem]:col-span-2">
          <h3 className="text-title">
            <button
              type="button"
              aria-expanded={open}
              aria-controls={detailsId}
              onClick={onToggle}
              className={cx(
                "stretched text-left after:-inset-x-3",
                !open && "after:-bottom-6 md:after:-bottom-7",
              )}
            >
              <span className={cx(styles.title, "flex flex-wrap items-center gap-x-3 gap-y-1")}>
                {title}
                <span className={styles.badge}><ServiceBadge status={status} /></span>
              </span>
            </button>
          </h3>
          <p className={cx(styles.summary, "mt-2 text-sm text-pretty text-muted")}>{summary}</p>
        </div>
        <span aria-hidden="true" data-toggle="" className={cx(styles.toggle, "noscript:hidden")}>
          <i data-ring="" className={styles.ring} />
          <i data-ring="" className={styles.ring} />
          <span data-disc="" className={styles.disc}>
            <PlusIcon />
            {/* The dark side of the same button. A circle uncovers it, so the
                plus turns white exactly where the dark surface has arrived. */}
            <span className={styles.fill}><PlusIcon /></span>
          </span>
        </span>
      </div>
      <div id={detailsId} className={styles.panel}>
        <div>
          <div className="pt-2 min-[22rem]:pl-10 md:pr-15 md:pl-20">
            <p className="text-sm text-pretty text-body">{description}</p>
            <p className="mt-3 flex gap-2 text-ui font-medium">
              <BenefitIcon className="mt-0.75 size-3.5" />
              {benefit}
            </p>
          </div>
          {inline && (
            <div className={styles.inline}>
              <InlinePreview id={id} open={open} play={play} />
            </div>
          )}
        </div>
      </div>
    </li>
  );
}
