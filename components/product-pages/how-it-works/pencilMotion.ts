import { prefersReducedMotion } from "@/lib/motion";

/** Milliseconds. The pencil waits until the product has landed. */
const start = 980;
const wayOut = 420;
const wayBack = 520;
const perLetter = 25;
const nextWord = 45;
const nextLine = 150;

/** The pencil is larger while it writes. */
const size = 1.6;

/**
 * The pencil in the mark of the seller leaves its place, writes the added
 * sentence word by word and goes home. The words appear under its tip, also
 * when the sentence runs over two lines. Everything is measured once and then
 * handed to the browser; the returned function takes it all back.
 */
export function writeNote(root: HTMLElement) {
  const pencil = root.querySelector<SVGSVGElement>("[data-edited] svg");
  const words = Array.from(root.querySelectorAll<HTMLElement>("[data-note] [data-word]"));
  if (
    !pencil?.animate ||
    !words.length ||
    prefersReducedMotion() ||
    // Still under the screen: the sentence is simply there when it comes.
    root.closest('[data-reveal="waiting"]')
  ) {
    return;
  }

  const box = pencil.getBoundingClientRect();
  const home = { x: box.left + box.width / 2, y: box.top + box.height / 2 };
  // The tip lies a third of the icon to the lower left of its middle.
  const tip = (parseFloat(getComputedStyle(pencil).width) || 14) * size * 0.33;
  const lines = words.map((word) => word.getBoundingClientRect());

  const frames: { at: number; transform: string; easing?: string }[] = [];
  /** Holds the tip of the pencil on a point of the page. */
  function hold(at: number, x: number, y: number, turn: number, easing = "ease-in-out") {
    const dx = x + tip - home.x;
    const dy = y - tip - home.y;
    frames.push({
      at,
      easing,
      transform: `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px) rotate(${turn}deg) scale(${size})`,
    });
  }

  const rest = "translate(0px, 0px) rotate(0deg) scale(1)";
  frames.push({ at: 0, transform: rest, easing: "cubic-bezier(.5, 0, .25, 1)" });

  const animations: Animation[] = [];
  let time = wayOut;
  lines.forEach(({ left, right, bottom, height }, i) => {
    const base = bottom - height * 0.24;
    if (i) time += Math.abs(lines[i - 1].bottom - bottom) > height / 2 ? nextLine : nextWord;
    const length = 40 + perLetter * (words[i].textContent?.length ?? 0);
    // Down on the paper, up and down with the letters, off again.
    const strokes = Math.max(2, Math.round((right - left) / 11));
    for (let stroke = 0; stroke <= strokes; stroke++) {
      const share = stroke / strokes;
      const up = stroke % 2;
      hold(
        time + length * share,
        left + (right - left) * share,
        base - (up ? 4 : 0),
        up ? 9 : -5,
      );
    }
    animations.push(
      words[i].animate(
        [
          { clipPath: "inset(-15% 100% -15% -5%)" },
          { clipPath: "inset(-15% -5% -15% -5%)" },
        ],
        { delay: start + time, duration: length, fill: "backwards" },
      ),
    );
    time += length;
  });

  const total = time + wayBack;
  // A small circle in the air before it settles into the mark.
  frames[frames.length - 1].easing = "cubic-bezier(.4, 0, .5, 1)";
  frames.push({
    at: time + wayBack * 0.72,
    transform: "translate(1px, -5px) rotate(14deg) scale(1.12)",
    easing: "ease-in-out",
  });
  frames.push({ at: total, transform: rest });

  animations.push(
    pencil.animate(
      frames.map(({ at, ...frame }) => ({ ...frame, offset: at / total })),
      { delay: start, duration: total },
    ),
  );

  function cancel() {
    window.removeEventListener("resize", cancel);
    for (const animation of animations) animation.cancel();
  }
  // Another width breaks the lines elsewhere.
  window.addEventListener("resize", cancel);
  return cancel;
}
