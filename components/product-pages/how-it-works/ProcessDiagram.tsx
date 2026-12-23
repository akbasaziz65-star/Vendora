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
import { WorkFlow } from "./WorkFlow";

type ProcessStep = {
  /** Decides how the step looks and how it takes the work on. */
  kind: "store" | "photo" | "agent" | "model" | "seller" | "publish";
  title: string;
  text: string;
  icon: ReactNode;
  tone: IconBoxTone;
  /** Pieces in which the work arrives over the link before this step. */
  parts?: number;
  /** How long the step keeps the work, in ms. See ProcessDiagram.module.css. */
  takes: number;
};

const steps: readonly ProcessStep[] = [
  {
    kind: "store",
    title: "Mağaza verisi",
    text: "Ürünler, siparişler",
    icon: <StoreIcon className="size-4.5" />,
    tone: "warning",
    takes: 170,
  },
  {
    kind: "photo",
    title: "Ürün fotoğrafı",
    text: "Senin çektiğin",
    icon: <CameraIcon className="size-4.5" />,
    tone: "soft",
    takes: 640,
  },
  {
    kind: "agent",
    title: "Vendora ajanı",
    text: "İşi parçalara böler",
    icon: <Logo variant="symbol" tone="mono" size="sm" />,
    tone: "accent",
    takes: 920,
  },
  {
    kind: "model",
    title: "Dil modeli",
    text: "Metni yazar",
    icon: <SparkIcon className="size-4.5" />,
    tone: "info",
    parts: 3,
    takes: 1040,
  },
  {
    kind: "seller",
    title: "Senin onayın",
    text: "Düzelt ya da onayla",
    icon: <PersonIcon className="size-4.5" />,
    tone: "dark",
    takes: 1560,
  },
  {
    kind: "publish",
    title: "Yayın",
    text: "Pazaryerinde",
    icon: <CheckIcon className="size-4.5" />,
    tone: "success",
    takes: 0,
  },
];

/**
 * From store data to a published listing, as a row or a column of steps. When
 * it comes into view, work travels through it once: the agent splits it, the
 * seller holds it, and only then the last link closes.
 */
export function ProcessDiagram() {
  return (
    <section aria-labelledby="process-title" className="container-page">
      <div className="border-t py-section">
        <SectionHeading
          id="process-title"
          eyebrow="Arka planda"
          title="Bir ilan aslında"
          accent="nasıl doğar?"
          text="Yapay zekâ hazırlar, sen karar verirsin. Bir ilan yayına bu sırayla ulaşır."
        />
        <WorkFlow role="list" className={cx(styles.flow, "mt-10 grid lg:mt-12")}>
          {steps.map((step, index) => (
            <Reveal
              as="li"
              key={step.kind}
              data-kind={step.kind}
              data-takes={step.takes}
              className={cx(styles.step, "relative grid")}
            >
              {index > 0 && <StepLink {...step} />}
              <StepNode {...step} />
            </Reveal>
          ))}
        </WorkFlow>
      </div>
    </section>
  );
}

/** The way from the step before to this one, and the work that comes along. */
function StepLink({ kind, parts = 1 }: ProcessStep) {
  return (
    <span aria-hidden="true" className={cx(styles.link, "text-decor")}>
      {/* Lies under the line of the last link and shows until it is closed. */}
      {kind === "publish" && <span className={styles.open} />}
      <span className={cx(styles.line, "bg-current")} />
      {Array.from({ length: parts }, (_, part) => (
        <span
          key={part}
          style={
            { "--turn": part, "--lane": part - (parts - 1) / 2 } as CSSProperties
          }
          className={styles.piece}
        />
      ))}
      <ChevronRightIcon className={cx(styles.arrow, "size-3.5")} />
    </span>
  );
}

function StepNode({ kind, title, text, icon, tone }: ProcessStep) {
  const agent = kind === "agent";

  return (
    <div
      className={cx(
        styles.node,
        "relative flex min-w-0 items-center gap-4 rounded-lg border-2 p-4 lg:flex-col lg:items-start lg:p-3 xl:p-4",
        agent ? "border-dark bg-dark text-white" : "border-transparent bg-card",
      )}
    >
      {/* Light that runs through the agent, and the dark frame that closes
          around the seller's step. Both lie exactly on the border. */}
      {(agent || kind === "seller") && (
        <span
          aria-hidden="true"
          className={cx(
            styles.frame,
            "pointer-events-none absolute -inset-0.5 rounded-lg border-2",
            agent ? "border-accent" : "border-ink",
          )}
        />
      )}
      <IconBox tone={tone} className={cx(styles.mark, "size-9")}>
        {icon}
      </IconBox>
      <div className="min-w-0">
        <p className="text-sm leading-snug font-semibold lg:text-ui xl:text-sm">
          {title}
        </p>
        <p className={cx("text-xs", agent ? "text-on-dark-muted" : "text-muted")}>
          {text}
        </p>
      </div>
    </div>
  );
}
