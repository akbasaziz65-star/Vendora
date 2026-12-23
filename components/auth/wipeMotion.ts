import { boxIn } from "@/components/marketing/geometry";
import type { CoverPart } from "./authScene";
import { createElasticSheet } from "./elasticSheet";

const give = { front: 18, rear: 46, bow: 34, squeeze: 0, radius: 40, round: 26, sharpen: 14 };
/** Distance to the screen before and after the trip, room for the corners. */
const outside = 36;

/**
 * One column has no room for two slabs. Here a sheet crosses the form: it comes
 * in from the side of the page that was asked for and leaves on the other one.
 * Heading and switch stay uncovered above it.
 */
export function createWipe(shell: HTMLElement): CoverPart {
  const art = shell.querySelector<SVGSVGElement>('[data-sheet-art="auth-wipe"]')!;
  const mark = art.querySelector<SVGGElement>("[data-mark]")!;
  const bar = shell.querySelector<HTMLElement>("[data-switch]")!;
  const sheet = createElasticSheet(art, give);
  let screen = 0;
  let width = 0;
  let height = 0;

  return {
    measure(wide) {
      if (wide) return;
      const { top, height: tall } = boxIn(shell, bar);
      const edge = top + tall + 12;
      screen = shell.offsetWidth;
      width = screen * 1.7;
      height = shell.offsetHeight - edge + 80; /* no corners at the bottom */
      art.style.top = `${edge}px`;
    },

    cover: () => (screen + outside + 52) / (screen + width + 2 * outside),

    step({ at, pace, wide }, dt) {
      if (wide) return false;
      const moving = sheet.step(-pace, dt);
      sheet.draw(screen + outside - at * (screen + width + 2 * outside), width, height);
      // The mark belongs to the screen. The sheet uncovers it and takes it away.
      const swing = sheet.swing.value;
      mark.setAttribute(
        "transform",
        `translate(${(screen / 2 + 14 * swing).toFixed(1)} 150) rotate(${(9 * swing).toFixed(2)}) scale(2.6)`,
      );
      return moving;
    },

    clear: sheet.flatten,
  };
}
