"use client";

import type { CSSProperties } from "react";
import { cx } from "@/lib/cx";
import { createLoop } from "@/lib/motion";
import styles from "./AnimatedSeal.module.css";
import { createSealPhysics } from "./sealPhysics";

/** Advance widths of Poppins Medium at 11px. The dot has room on its sides. */
const advances: Record<string, number> = {
  D: 7.8, A: 7.7, H: 7.8, Ç: 8.5, O: 8.6, K: 7, Z: 6.1, M: 9.7, N: 7.9, S: 6.6,
  " ": 2.9,
  "•": 8.1,
};

const first = "DAHA ÇOK ZAMAN";
const text = Array.from(`${first}•DAHA AZ KAOS•`);
const widthOf = (letters: readonly string[]) =>
  letters.reduce((sum, letter) => sum + advances[letter], 0);

/** Equal gaps between the real letter widths, all the way around. */
const tracking = (2 * Math.PI * 46 - widthOf(text)) / text.length;
const degrees = 180 / Math.PI / 46;
/** Clockwise from the right: the first phrase is centered on the upper left. */
const startAngle =
  232 - ((widthOf(Array.from(first)) + (first.length - 1) * tracking) / 2) * degrees;

const writeTime = 1300;
const glyphs = text.map((letter, i) => {
  const before = widthOf(text.slice(0, i)) + i * tracking;
  const angle = startAngle + (before + advances[letter] / 2) * degrees;
  return {
    letter,
    angle: Math.round(angle * 100) / 100,
    // The pen travels at one speed, so narrow letters follow faster.
    delay: Math.round((before / (2 * Math.PI * 46)) * writeTime),
  };
});

/** Runs the star only while the seal is on screen. */
function watchSeal(svg: SVGSVGElement | null) {
  const star = svg?.querySelector<SVGGElement>("[data-star]");
  if (!svg || !star || !("IntersectionObserver" in window)) return undefined;

  const letters = Array.from(svg.querySelectorAll<SVGTextElement>("text"), (node) => ({
    node,
    index: Number(node.dataset.index),
    drawn: 0,
  }));
  const physics = createSealPhysics(glyphs.map(({ angle }) => (angle * Math.PI) / 180));
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let visible = false;

  const loop = createLoop((dt) => {
    physics.advance(dt);
    const { x, y, turn } = physics.star;
    star.setAttribute(
      "transform",
      `translate(${(60 + x).toFixed(2)} ${(60 + y).toFixed(2)}) rotate(${((turn * 180) / Math.PI).toFixed(1)})`,
    );
    for (const letter of letters) {
      const offset = physics.letters[letter.index].value;
      if (Math.abs(offset - letter.drawn) < 0.03) continue;
      letter.drawn = offset;
      // Every glyph has its own rotated axes: up is always outwards.
      letter.node.style.transform = `translateY(${(-offset).toFixed(2)}px)`;
    }
    return true;
  });

  function update() {
    if (!star || !visible || motion.matches) {
      loop.stop();
      if (star && motion.matches) {
        star.setAttribute("transform", "translate(60 60)");
        for (const { node } of letters) node.style.transform = "";
      }
      return;
    }
    // Wait for the star to grow and settle, also after a late hydration.
    const entrance = star.firstElementChild?.getAnimations()[0];
    if (!entrance) loop.start();
    else
      entrance.finished.then(
        () => {
          if (visible && !motion.matches) loop.start();
        },
        () => undefined,
      );
  }

  const observer = new IntersectionObserver((entries) => {
    visible = entries[entries.length - 1].isIntersecting;
    update();
  });
  observer.observe(svg);
  motion.addEventListener("change", update);
  return () => {
    visible = false;
    loop.stop();
    observer.disconnect();
    motion.removeEventListener("change", update);
  };
}

export function AnimatedSeal({ className }: { className?: string }) {
  return (
    <svg
      ref={watchSeal}
      aria-hidden="true"
      viewBox="0 0 120 120"
      className={cx("pointer-events-none size-30 overflow-visible fill-ink", className)}
      style={{ "--star-start": `${writeTime + 150}ms` } as CSSProperties}
    >
      <g fontSize="11" textAnchor="middle" className="font-medium">
        {glyphs.map(({ angle, letter, delay }, i) =>
          letter === " " ? null : (
            <g
              key={i}
              transform={`rotate(${Math.round((angle + 90) * 100) / 100} 60 60)`}
              className={styles.glyph}
              style={{ animationDelay: `${delay}ms` }}
            >
              <text x="60" y="14" data-index={i}>
                {letter}
              </text>
            </g>
          ),
        )}
      </g>
      <g data-star="" transform="translate(60 60)">
        <path
          className={styles.star}
          d="M0 -13.25C1.4 -4 4 -1.4 13.25 0 4 1.4 1.4 4 0 13.25 -1.4 4 -4 1.4 -13.25 0 -4 -1.4 -1.4 -4 0 -13.25Z"
        />
      </g>
    </svg>
  );
}
