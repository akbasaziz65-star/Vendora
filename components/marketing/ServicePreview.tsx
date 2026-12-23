"use client";

import { useEffect, useState, type CSSProperties } from "react";
import { cx } from "@/lib/cx";
import { ConversationScene } from "./service-previews/ConversationScene";
import { InventoryScene } from "./service-previews/InventoryScene";
import { ListingScene } from "./service-previews/ListingScene";
import { ReportScene } from "./service-previews/ReportScene";
import { StoresScene } from "./service-previews/StoresScene";
import styles from "./ServicePreview.module.css";

/** In the order of the list, which also gives the direction of a change. */
const scenes = [
  { id: "product-listing", title: "Ürün ilanı", tag: "Örnek", Scene: ListingScene },
  { id: "customer-questions", title: "Soru asistanı", tag: "Örnek", Scene: ConversationScene },
  { id: "stock-price-alerts", title: "Stok takibi", tag: "Örnek", Scene: InventoryScene },
  { id: "weekly-summary", title: "Haftalık satış", tag: "Örnek", Scene: ReportScene, dark: true },
  { id: "stock-sync", title: "Pazaryerleri", tag: "Yakında", Scene: StoresScene },
];

const rank = (id: string) => scenes.findIndex((scene) => scene.id === id);

/**
 * Starts the scene once enough of the card is on the screen. A card that left
 * the screen, a hidden one and reduced motion show the last frame. The scenes
 * are plain CSS on one clock, so nothing here has to be timed or cleaned up.
 */
function watchCard(card: HTMLDivElement | null) {
  if (!card) return;
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let observer: IntersectionObserver | undefined;

  function finish() {
    observer?.disconnect();
    card!.dataset.play = "still";
  }

  if (motion.matches || typeof IntersectionObserver === "undefined") {
    finish();
    return;
  }
  observer = new IntersectionObserver(
    (entries) => {
      const { isIntersecting, intersectionRatio } = entries[entries.length - 1];
      if (card.dataset.play === "waiting") {
        if (intersectionRatio >= 0.35) card.dataset.play = "yes";
      } else if (!isIntersecting) {
        finish();
      }
    },
    { threshold: [0, 0.35] },
  );
  observer.observe(card);
  motion.addEventListener("change", finish);
  return () => {
    observer.disconnect();
    motion.removeEventListener("change", finish);
  };
}

function PreviewCard({
  id,
  play,
  paused,
  step = 0,
  leaving,
}: {
  id: string;
  /** Lets the scene start when the card is visible. */
  play: boolean;
  /** Freezes the scene where it is. */
  paused?: boolean;
  /** 1 comes from below, -1 from above. */
  step?: number;
  /** Direction in which the card makes room. */
  leaving?: number;
}) {
  const scene = scenes[rank(id)];
  if (!scene) return null;
  const { title, tag, Scene, dark } = scene;

  return (
    <div
      ref={play ? watchCard : undefined}
      // Only the first value. From here on `watchCard` writes it.
      data-play="waiting"
      data-paused={paused || undefined}
      data-leaving={leaving === undefined ? undefined : ""}
      className={cx(styles.card, dark && styles.dark)}
      style={
        {
          "--from": step ? `${step * 32}px` : "14px",
          "--lean": `${step * -8}deg`,
          "--away": `${(leaving ?? 0) * -22}px`,
        } as CSSProperties
      }
    >
      <div className={styles.head}>
        <span>{title}</span>
        <span className={styles.tag}>{tag}</span>
      </div>
      <Scene />
    </div>
  );
}

type Deck = {
  replay: number;
  play: boolean;
  card: { run: number; id: string; step: number };
  leaving: Deck["card"] | null;
};

/**
 * The preview beside the list. The old card steps back while the new one
 * arrives from the direction of its row. There are never more than two.
 */
export function PreviewDeck({
  id,
  replay,
  play,
}: {
  id: string;
  /** A new value plays the same scene again. */
  replay: number;
  play: boolean;
}) {
  const [deck, setDeck] = useState<Deck>({
    replay,
    play,
    card: { run: 0, id, step: 0 },
    leaving: null,
  });
  const { card, leaving } = deck;

  if (card.id !== id || deck.replay !== replay || deck.play !== play) {
    setDeck({
      replay,
      play,
      card: { run: card.run + 1, id, step: Math.sign(rank(id) - rank(card.id)) },
      leaving: play && deck.play ? card : null,
    });
  }

  useEffect(() => {
    if (!leaving) return;
    const timer = window.setTimeout(
      () => setDeck((current) => ({ ...current, leaving: null })),
      460,
    );
    return () => window.clearTimeout(timer);
  }, [leaving]);

  return (
    <div aria-hidden="true" className={styles.frame}>
      <span key={card.run} data-step={card.step} className={styles.stack} />
      {/* One keyed list: the leaving card keeps its element and its state. */}
      {[leaving, card].map(
        (item) =>
          item && (
            <PreviewCard
              key={item.run}
              id={item.id}
              play={play}
              step={item.step}
              leaving={item === leaving ? card.step : undefined}
            />
          ),
      )}
    </div>
  );
}

/**
 * The preview inside an open row on small screens. It plays each time the row
 * opens and stands still while the row closes over it.
 */
export function InlinePreview({
  id,
  open,
  play,
}: {
  id: string;
  open: boolean;
  play: boolean;
}) {
  const active = open && play;
  const [state, setState] = useState({ run: 0, active: false });
  if (state.active !== active) {
    setState({ run: state.run + Number(active), active });
  }
  // A closed row that was never open does not even hold the drawing.
  if (!open && state.run === 0) return null;

  return (
    <div aria-hidden="true" className={cx(styles.frame, styles.inline)}>
      <PreviewCard key={state.run} id={id} play={state.run > 0} paused={!active} />
    </div>
  );
}
