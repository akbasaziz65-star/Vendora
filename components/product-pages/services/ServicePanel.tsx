import { ClockIcon } from "@/components/marketing/icons";
import type { Service } from "@/components/marketing/servicesData";
import { signupItem } from "@/components/site/navigation";
import { ButtonLink } from "@/components/ui/Button";
import { enterDelay } from "../shared/enterDelay";
import { BoltIcon } from "../shared/icons";
import { ServiceComparison } from "./ServiceComparison";
import type { ServiceDetails } from "./serviceDetails";
import styles from "./Services.module.css";

/**
 * Content of an open service card. Its entrances start whenever the panel is
 * displayed: the panel is `display: none` while the card is closed.
 */
export function ServicePanel({
  service,
  details,
}: {
  service: Service;
  details: ServiceDetails | undefined;
}) {
  const planned = service.status === "soon";
  const ActionIcon = planned ? ClockIcon : BoltIcon;

  return (
    <div className="border-t pt-6">
      {details ? (
        <div className="grid gap-7 lg:grid-cols-[minmax(0,17fr)_minmax(0,25fr)]">
          <div>
            {/* An accent line leaves this heading, turns into the rail beside
                the comparison and passes every row. See Services.module.css. */}
            <h3 className={`${styles.flowTitle} eyebrow`}>
              <span className="animate-fade-up [--enter-delay:0ms]">
                {planned ? "Nasıl çalışacak" : "Nasıl çalışır"}
              </span>
            </h3>
            <ol role="list" className={`${styles.steps} mt-4 grid gap-4`}>
              {details.steps.map((step, index) => (
                <li
                  key={step}
                  style={enterDelay(60 + index * 150)}
                  className="flex animate-fade-up gap-4 text-sm"
                >
                  <span
                    aria-hidden="true"
                    className="grid size-8 shrink-0 place-items-center rounded-full bg-ink text-ui font-semibold text-white"
                  >
                    {index + 1}
                  </span>
                  {/* 4px centers the first line on the number. */}
                  <span className="min-w-0 pt-1 text-pretty">{step}</span>
                </li>
              ))}
            </ol>
          </div>
          <div className={styles.difference}>
            <h3 className="eyebrow animate-fade-up [--enter-delay:180ms]">
              Klasik araçlardan farkı
            </h3>
            <ServiceComparison
              comparison={details.comparison}
              planned={planned}
            />
          </div>
        </div>
      ) : (
        <p className="animate-fade-up text-sm text-body [--enter-delay:0ms]">
          {service.description}
        </p>
      )}

      <div className={`${styles.benefit} mt-6 flex animate-fade-up flex-col gap-4 rounded-md bg-ink p-4 text-white [--enter-delay:560ms] sm:min-h-19 sm:flex-row sm:items-center sm:justify-between sm:pl-6`}>
        <p className="flex gap-3 text-md font-medium">
          <ActionIcon className="mt-1 size-4.5 text-accent" />
          <span className="min-w-0 text-pretty">{service.benefit}</span>
        </p>
        {planned ? (
          <p className="text-ui text-on-dark-muted sm:pr-3">
            Henüz kullanıma açık değil
          </p>
        ) : (
          <ButtonLink
            href={signupItem.href}
            variant="onDark"
            size="sm"
            className="shrink-0"
          >
            Bu hizmeti dene
          </ButtonLink>
        )}
      </div>
    </div>
  );
}
