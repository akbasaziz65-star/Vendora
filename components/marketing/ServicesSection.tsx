"use client";

import { useState, useSyncExternalStore } from "react";
import { HeaderStroke } from "@/components/site/HeaderStroke";
import { servicesItem } from "@/components/site/navigation";
import { ButtonLink } from "@/components/ui/Button";
import { ServicesAccordion } from "./ServicesAccordion";
import { PreviewDeck } from "./ServicePreview";
import { ArrowRightIcon } from "./icons";
import { attachLetterWave } from "./letterWave";
import { waveHandlers } from "./radialWave";
import { services } from "./servicesData";
import styles from "./ServicesSection.module.css";
import { useSectionEntrance } from "./useSectionEntrance";

const compact = "(width < 64rem)";
function subscribe(change: () => void) {
  const query = window.matchMedia(compact);
  query.addEventListener("change", change);
  return () => query.removeEventListener("change", change);
}

/** Leaves to the right while its twin arrives from the left. */
function Arrows() {
  return (
    <span className={styles.arrows}><ArrowRightIcon /><ArrowRightIcon /></span>
  );
}

/**
 * One long stroke of a brush and a short one back. The shapes carry the varying
 * width; each is uncovered by a wide line in a mask that runs along it.
 */
function BrushUnderline() {
  return (
    <svg
      viewBox="0 0 240 16"
      preserveAspectRatio="none"
      aria-hidden="true"
      data-underline=""
      className={styles.brush}
    >
      <mask id="services-brush-out" maskUnits="userSpaceOnUse" x="0" y="0" width="240" height="16">
        <path d="M-2 12C45 6 98 4.6 150 4.8C185 5 214 6 243 8.6" pathLength="1" />
      </mask>
      <mask id="services-brush-back" maskUnits="userSpaceOnUse" x="0" y="0" width="240" height="16">
        <path d="M241 8.3C214 8.9 190 10.6 164 14" pathLength="1" />
      </mask>
      <path
        mask="url(#services-brush-out)"
        d="M3 10.6C40 5.5 95 2.9 150 3.3C186 3.6 215 5.2 237.5 7.5C239 7.8 238.6 9.1 237 8.9C211 6.9 182 6.5 150 6.6C98 6.7 46 9 5 13.2C2.5 13.4 1.4 11.2 3 10.6Z"
      />
      <path
        mask="url(#services-brush-back)"
        d="M237.5 7.6C214 8 190 9.4 170.5 12.5C169 12.9 169.5 14 171 13.7C191 11.1 214 9.8 237 9Z"
      />
    </svg>
  );
}

function ServicesIntro() {
  return (
    <>
      <p className={`eyebrow ${styles.label}`}>
        {Array.from("Hizmetler", (letter, i) => (
          <span key={i} style={{ animationDelay: `${150 + i * 32}ms` }}>{letter}</span>
        ))}
      </p>
      <h2 id="services-title" className="headline mt-3 text-section">
        <span className={styles.mask}><span>Tekrar eden işler</span></span>{" "}
        <em className={styles.italic} ref={attachLetterWave}>
          <span className="sr-only">yapay zekâda.</span>
          <bdi aria-hidden="true">
            {Array.from("yapay zekâda.", (letter, i) => (
              <span key={i} data-letter="">{letter === " " ? "\u00a0" : letter}</span>
            ))}
          </bdi>
          <BrushUnderline />
        </em>
      </h2>
      <p className={`mt-6 max-w-md text-md text-pretty text-body ${styles.copy}`}>
        Sen ürününe ve müşterine odaklan. Vendora ajanı her gün tekrar eden
        işleri senin yerine hazırlar; son söz sende.
      </p>
      {/* Two layers open from the pointer: a thin pastel edge ahead, then the
          dark surface with its own white copy of the label. */}
      <ButtonLink
        href={servicesItem.href}
        variant="secondary"
        className={`mt-7 ${styles.action}`}
        {...waveHandlers}
        trailingIcon={<Arrows />}
      >
        Hizmetlere göz at
        <span aria-hidden="true" data-wave="" className={`${styles.wave} ${styles.edge}`} />
        <span aria-hidden="true" data-wave="" className={`${styles.wave} ${styles.ink}`}>
          Hizmetlere göz at
          <Arrows />
        </span>
        <HeaderStroke variant="signup" />
      </ButtonLink>
    </>
  );
}

export function ServicesSection() {
  const { section, phase } = useSectionEntrance<HTMLElement>();
  const inline = useSyncExternalStore(
    subscribe,
    () => window.matchMedia(compact).matches,
    () => false,
  );
  const [selection, select] = useState({ id: services[0].id, open: true, replay: 0 });
  const play = phase === "ready" || phase === "instant";

  /** The preview outlives a closed row. Opening the same row plays it again. */
  function toggle(id: string) {
    select((current) => {
      const open = id !== current.id || !current.open;
      const again = open && id === current.id;
      return { id, open, replay: current.replay + Number(again) };
    });
  }

  return (
    <section ref={section} data-phase={phase} aria-labelledby="services-title" className="container-page">
      <div className={`${styles.layout} grid gap-10 py-section lg:grid-cols-[1fr_minmax(30rem,1fr)] lg:gap-12`}>
        <div className="min-w-0">
          <ServicesIntro />
          {!inline && (
            <div className="max-lg:hidden">
              <PreviewDeck id={selection.id} replay={selection.replay} play={play} />
            </div>
          )}
        </div>
        <ServicesAccordion
          services={services}
          inline={inline}
          openId={selection.open ? selection.id : null}
          play={play}
          onSelect={toggle}
        />
      </div>
    </section>
  );
}
