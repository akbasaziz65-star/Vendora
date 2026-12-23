import type { CSSProperties, ReactNode } from "react";
import { CameraIcon, CheckIcon, PersonIcon } from "@/components/marketing/icons";
import { Reveal } from "@/components/marketing/Reveal";
import { Logo } from "@/components/site/Logo";
import { cx } from "@/lib/cx";
import { IconBox } from "../shared/IconBox";
import type { IconBoxTone } from "../shared/IconBox";
import { ChevronRightIcon, SparkIcon, StoreIcon } from "../shared/icons";
import { SectionHeading } from "../shared/SectionHeading";
import styles from "./ProcessDiagram.module.css";

type ProcessStep = {
  title: string;
  text: string;
  icon: ReactNode;
  tone: IconBoxTone;
  /** `agent` is the dark center, `seller` has a dark frame. */
  emphasis?: "agent" | "seller";
};

const steps: readonly ProcessStep[] = [
  {
    title: "Mağaza verisi",
    text: "Ürünler, siparişler",
    icon: <StoreIcon className="size-4.5" />,
    tone: "warning",
  },
  {
    title: "Ürün fotoğrafı",
    text: "Senin çektiğin",
    icon: <CameraIcon className="size-4.5" />,
    tone: "soft",
  },
  {
    title: "Vendora ajanı",
    text: "İşi parçalara böler",
    icon: <Logo variant="symbol" tone="mono" size="sm" />,
    tone: "accent",
    emphasis: "agent",
  },
  {
    title: "Dil modeli",
    text: "Metni yazar",
    icon: <SparkIcon className="size-4.5" />,
    tone: "info",
  },
  {
    title: "Senin onayın",
    text: "Düzelt ya da onayla",
    icon: <PersonIcon className="size-4.5" />,
    tone: "dark",
    emphasis: "seller",
  },
  {
    title: "Yayın",
    text: "Pazaryerinde",
    icon: <CheckIcon className="size-4.5" />,
    tone: "success",
  },
];

const looks = {
  plain: "border-transparent bg-card",
  agent: "border-dark bg-dark text-white",
  seller: "border-ink bg-card",
};

/** From store data to a published listing, as a row or a column of steps. */
export function ProcessDiagram() {
  return (
    <section aria-labelledby="process-title" className="container-page">
      <div className="border-t py-section">
        <SectionHeading
          id="process-title"
          eyebrow="Arka planda"
          title={
            <>
              Bir ilan aslında <em className="inline-block">nasıl doğar?</em>
            </>
          }
          text="Yapay zekâ hazırlar, sen karar verirsin. Bir ilan yayına bu sırayla ulaşır."
        />
        <ol role="list" className={cx(styles.flow, "mt-10 grid lg:mt-12")}>
          {steps.map(({ title, text, icon, tone, emphasis }, index) => (
            <Reveal
              as="li"
              key={title}
              data-main={emphasis === "agent" ? "" : undefined}
              data-seller={emphasis === "seller" ? "" : undefined}
              style={{ "--order": index } as CSSProperties}
              className={cx(styles.step, "relative grid")}
            >
              {index > 0 && (
                <span
                  aria-hidden="true"
                  className={cx(styles.link, "text-decor")}
                >
                  <span className={cx(styles.line, "bg-current")} />
                  <span className={styles.pulse} />
                  <ChevronRightIcon className={cx(styles.arrow, "size-3.5")} />
                </span>
              )}
              <div
                className={cx(
                  styles.node,
                  "flex min-w-0 items-center gap-4 rounded-lg border-2 p-4 lg:flex-col lg:items-start lg:p-3 xl:p-4",
                  looks[emphasis ?? "plain"],
                )}
              >
                <IconBox tone={tone} className={cx(styles.mark, "size-9")}>
                  {icon}
                </IconBox>
                <div className="min-w-0">
                  <p className="text-sm leading-snug font-semibold lg:text-ui xl:text-sm">
                    {title}
                  </p>
                  <p
                    className={cx(
                      "text-xs",
                      emphasis === "agent"
                        ? "text-on-dark-muted"
                        : "text-muted",
                    )}
                  >
                    {text}
                  </p>
                </div>
              </div>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}
