"use client";

import { useState } from "react";
import { Reveal } from "@/components/marketing/Reveal";
import { ServiceBadge } from "@/components/marketing/ServiceBadge";
import { BoxIcon } from "@/components/marketing/icons";
import type { Service } from "@/components/marketing/servicesData";
import { cx } from "@/lib/cx";
import { IconBox } from "../shared/IconBox";
import { ToggleIcon } from "../shared/ToggleIcon";
import { useServiceExpansion } from "./useServiceExpansion";
import { ServicePanel } from "./ServicePanel";
import { ServiceScene } from "./ServiceScene";
import styles from "./Services.module.css";
import { serviceDetails } from "./serviceDetails";

/**
 * Service cards of which one can be open. The open card takes the full width
 * and shows how the service works. The first one starts open.
 */
export function ServicesGrid({ services }: { services: readonly Service[] }) {
  const [openId, setOpenId] = useState<string | null>(services[0]?.id ?? null);
  const capture = useServiceExpansion();

  return (
    <ul className={cx(styles.grid, "grid gap-4")}>
      {services.map((service, index) => {
        const open = service.id === openId;

        return (
          <Reveal
            as="li"
            key={service.id}
            delay={50}
            className={cx(
              styles.item,
              open && styles.open,
              "min-w-0 animate-fade-up",
              // On the first screen it follows the heading and its text.
              index === 0 && "[--enter-delay:150ms]",
            )}
          >
            <ServiceCard
              service={service}
              open={open}
              onToggle={(button) => {
                capture(button);
                setOpenId(open ? null : service.id);
              }}
            />
          </Reveal>
        );
      })}
    </ul>
  );
}

function ServiceCard({
  service,
  open,
  onToggle,
}: {
  service: Service;
  open: boolean;
  onToggle: (button: HTMLButtonElement) => void;
}) {
  const details = serviceDetails[service.id];
  const Icon = details?.icon ?? BoxIcon;
  const panelId = `service-${service.id}`;

  return (
    <div
      data-service-card=""
      className={cx(
        "relative isolate h-full rounded-xl border border-transparent",
        // An open card is no longer a control, only its head is.
        !open && "raise press [--press-scale:0.99]",
      )}
    >
      <span aria-hidden="true" className={styles.paper} />
      <svg aria-hidden="true" className={styles.outline} fill="none">
        <rect width="100%" height="100%" rx="27" pathLength="100" />
      </svg>

      {/* The button covers this whole area, so its name stays short. */}
      <div className={cx(styles.head, "group/toggle relative p-5 md:p-7")}>
        <div className="flex items-center gap-3">
          <span data-start="" data-motion={details?.motion} className={styles.icon}>
            <IconBox tone={details?.tone ?? "neutral"} className="size-11">
              <Icon className="size-5" />
            </IconBox>
            {details?.motion === "nudge" && (
              <span aria-hidden="true" className={styles.typing}><i /><i /><i /></span>
            )}
          </span>
          <span data-start="" className="inline-flex"><ServiceBadge status={service.status} /></span>
          <span data-end="" className="pointer-events-none ml-auto">
            <ToggleIcon open={open} className={styles.toggle} />
          </span>
        </div>
        <h2 className="mt-5 text-[1.375rem] leading-[1.3] font-medium">
          <button
            type="button"
            aria-expanded={open}
            aria-controls={panelId}
            onClick={(event) => onToggle(event.currentTarget)}
            className="stretched text-left after:rounded-xl"
          >
            <span data-start="" className="inline-block">{service.title}</span>
          </button>
        </h2>
        <p data-start="" className="mt-2 text-sm text-pretty text-body">{service.summary}</p>
        {open && details && <ServiceScene motion={details.motion} />}
      </div>

      {/* Closed panels leave the layout and the tab order. Without JavaScript
          they stay open. */}
      <div
        id={panelId}
        className={cx(
          styles.panel, "px-5 pb-5 md:px-7 md:pb-7",
          !open && "hidden noscript:block",
        )}
      >
        <ServicePanel service={service} details={details} />
      </div>
    </div>
  );
}
