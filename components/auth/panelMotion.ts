import { clamp, smooth } from "@/components/marketing/geometry";
import type { CoverPart } from "./authScene";
import { createElasticSheet } from "./elasticSheet";

const give = { front: 16, rear: 40, bow: 24, squeeze: 9, radius: 28, round: 30, sharpen: 10 };

/**
 * Two slabs that trade places. The product panel comes off the page, turns its
 * front edge up and crosses over the form column, which sinks back and leans
 * the other way. For a moment in the middle the panel hides the whole form.
 */
export function createPanel(shell: HTMLElement): CoverPart {
  const column = shell.querySelector<HTMLElement>("[data-column]")!;
  const main = column.querySelector("main")!;
  const panel = shell.querySelector<HTMLElement>("[data-panel]")!;
  const shade = panel.querySelector<HTMLElement>("[data-shade]")!;
  const beam = panel.querySelector<SVGGElement>("[data-beam]")!;
  const sheet = createElasticSheet(panel.querySelector("[data-sheet-art]")!, give);

  let width = 0;
  let height = 0;
  let start = 0; /* left edge of the panel beside the login form */
  let way = 0; /* from there to its place beside the sign-up form */
  let center = 0;
  let hidden = 0.42;
  let rush = 0; /* the fastest moment since the last stop */

  return {
    measure(wide) {
      if (!wide) return;
      const frame = shell.offsetWidth - panel.offsetLeft - panel.offsetWidth;
      width = panel.offsetWidth;
      height = panel.offsetHeight;
      start = panel.offsetLeft;
      way = frame - start;
      center = shell.offsetWidth / 2;
      // Panel and form move against each other, so both of its edges pass the
      // form at mirrored times. The heading may stick out a little.
      hidden = (main.offsetLeft + main.offsetWidth + 20) / (shell.offsetWidth - frame);
    },

    cover: () => hidden,

    step({ at, goal, pace, wide }, dt) {
      if (!wide) return false;
      const left = Math.abs(goal - at);
      rush = Math.max(rush, Math.min(1, Math.abs(pace)));
      if (left < 0.012 && rush > 0.25) {
        sheet.dock(goal ? -rush : rush);
        rush = 0;
      }

      const moving = sheet.step(-pace, dt);
      const swing = sheet.swing.value;
      const lift = sheet.lift.value;
      sheet.draw(0, width, height);

      // Each slab knows its own way from the stylesheet.
      const shift = `calc(var(--auth-destination) * ${at.toFixed(5)}) 0`;
      panel.style.translate = shift;
      panel.style.transform =
        `perspective(1800px) rotateY(${(-7 * swing).toFixed(3)}deg) scale(${(1 + 0.018 * lift).toFixed(4)})`;
      shade.style.transform = `translate(${(-20 * swing).toFixed(1)}px, ${(8 * lift).toFixed(1)}px)`;
      shade.style.opacity = clamp(lift).toFixed(3);

      // The light stands still in the middle of the page. The panel slides
      // through under it, so it runs over the surface the other way.
      beam.setAttribute("transform", `translate(${(center - start - way * at).toFixed(1)} 0)`);
      beam.style.opacity = (0.75 * clamp(lift)).toFixed(3);

      // Out of sight around the middle: a form taller than the panel would
      // otherwise change in the narrow strip under it.
      const seen = smooth((Math.abs(at - 0.5) - 0.03) / 0.08);
      column.style.translate = shift;
      column.style.transform =
        `perspective(1800px) rotateY(${(4 * swing).toFixed(3)}deg) scale(${(1 - 0.05 * lift).toFixed(4)})`;
      column.style.opacity = (seen * (1 - 0.24 * clamp(lift))).toFixed(3);
      return moving;
    },

    clear() {
      rush = 0;
      sheet.flatten();
      for (const { style } of [panel, column, shade]) {
        style.translate = style.transform = style.opacity = "";
      }
    },
  };
}
