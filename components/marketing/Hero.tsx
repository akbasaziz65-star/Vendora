import { Fragment } from "react";
import { cx } from "@/lib/cx";
import styles from "./Hero.module.css";
import { AnimatedSeal } from "./AnimatedSeal";
import { HeroActions } from "./HeroActions";
import { HeroHighlights } from "./HeroHighlights";
import { HeroVisual } from "./HeroVisual";

const opening = "E-ticaretin yükünü";
const closing = "biz taşıyalım.";
const description =
  "Vendora, küçük satıcılar için bir yapay zekâ ajanı. Ürün ilanını fotoğraftan yazar, müşteri sorularına cevap hazırlar, stok ve fiyat sorunlarını önceden haber verir.";

/** Uneven like a hand: the same few steps in turn, no randomness. */
const strokes = [46, 38, 52, 41, 57, 36, 48];

/** Start of every letter in ms, with a breath after the hyphen and each word. */
function typeWords(text: string) {
  let time = 0;
  let count = 0;
  return text.split(" ").map((word) => {
    const start = time;
    const letters = Array.from(word, (letter) => {
      const delay = time;
      time += strokes[count++ % strokes.length] + (letter === "-" ? 70 : 0);
      return { letter, delay };
    });
    time += 130;
    return { word, start, letters };
  });
}

const typedWords = typeWords(opening);

/**
 * The letters are inline, so the browser still shapes and kerns the word as a
 * whole. Only the word moves while it is typed.
 */
function TypedLine() {
  return (
    <span aria-hidden="true" className={styles.typeLine}>
      {typedWords.map(({ word, start, letters }, index) => (
        <Fragment key={word}>
          {index > 0 && " "}
          <span className={styles.typeWord} style={{ animationDelay: `${start}ms` }}>
            {letters.map(({ letter, delay }, i) => (
              <span key={i} style={{ animationDelay: `${delay}ms` }}>
                {letter}
              </span>
            ))}
          </span>
        </Fragment>
      ))}
    </span>
  );
}

/**
 * First section of the home page. It owns its own space only: the next section
 * brings the dividing line and its own top padding.
 */
export function Hero() {
  return (
    <section
      aria-labelledby="hero-title"
      className="container-page pt-7 pb-section lg:pt-10"
    >
      <div className="relative">
        <div className="stagger text-center">
          {/* 8px into the gutter on both sides: the first line then fits on a
              360px phone without a break. */}
          <h1
            id="hero-title"
            aria-label={`${opening} ${closing}`}
            className="headline -mx-2 text-hero text-balance"
          >
            <TypedLine />{" "}
            {/* The full stop is light and pulls the words to the left of the
                axis. The padding brings them back. */}
            <em aria-hidden="true" className={cx(styles.signature, "block pl-[0.08em]")}>
              {closing}
            </em>
          </h1>
          <p className="mx-auto mt-5 max-w-[33rem] text-body text-balance md:mt-7 lg:max-w-[min(33rem,51%)] lg:text-wrap">
            <span className={styles.written}>{description}</span>
          </p>
          <HeroActions />
        </div>
        <AnimatedSeal className="absolute top-0 right-5 max-lg:hidden" />
      </div>

      <div className={cx(styles.visual, "mt-12 md:mt-7")}>
        <HeroVisual />
        <HeroHighlights />
        <CornerNotes />
      </div>
    </section>
  );
}

/** Two short lines beside the foot of the sales card, on wide screens only. */
function CornerNotes() {
  return (
    <div className={cx(styles.notes, "text-ui text-body max-lg:hidden")}>
      <p className="absolute bottom-0 left-0">
        <span aria-hidden="true" className="mb-3 block h-px w-9 bg-decor" />
        <span className={styles.note}>
          Tekrar eden işleri
          <br />
          yapay zekâ üstlenir.
        </span>
      </p>
      <p className="absolute right-0 bottom-0 flex gap-4">
        <span aria-hidden="true" className="mt-2.5 h-px w-9 bg-decor" />
        {/* The inner one has to stay inline, see .note. */}
        <span>
          <span className={styles.note}>
            Daha az kaos.
            <br />
            Mağazana daha çok zaman.
          </span>
        </span>
      </p>
    </div>
  );
}
