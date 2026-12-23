import { createEnvelope } from "./envelopeMotion";
import { createPanelStroke } from "./panelStroke";
import { createParcel } from "./parcelMotion";
import { watchScene } from "./watchScene";

/** ms after the panel has come into view. Closing.module.css has the texts. */
const envelopeAt = 150;
const parcelAt = 380;

/**
 * Connects the sign-up form with the drawings around it. The form knows
 * nothing about this: it keeps its own rules and never waits for a movement.
 *
 *   focus   envelope opens, outline runs around the panel
 *   typing  the pen moves on. Only "empty" and "valid" are read, never the
 *           address, and nothing is kept
 *   button  the parcel is picked up and set down again
 */
export function watchClosing(panel: HTMLDivElement | null) {
  const letter = panel?.querySelector<SVGSVGElement>("[data-envelope]");
  const crate = panel?.querySelector<SVGSVGElement>("[data-parcel]");
  const outline = panel?.querySelector<SVGSVGElement>("[data-stroke]");
  const input = panel?.querySelector<HTMLInputElement>("form input");
  const button = panel?.querySelector<HTMLButtonElement>("form button");
  if (!panel || !letter || !crate || !outline || !input || !button) return undefined;

  const area = panel;
  const field = input;
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const envelope = createEnvelope(letter);
  const parcel = createParcel(crate, envelope.bump);
  const stroke = createPanelStroke(area, outline);
  let timers: number[] = [];

  function wait(ms: number, run: () => void) {
    timers.push(window.setTimeout(run, ms));
  }
  function clear() {
    timers.forEach((timer) => window.clearTimeout(timer));
    timers = [];
  }

  /** Units of a 220 wide drawing from its place to the edge of the panel. */
  function gap(drawing: SVGSVGElement, side: "left" | "top") {
    const from = drawing.getBoundingClientRect();
    const unit = from.width / 220 || 1;
    return (from[side] - area.getBoundingClientRect()[side]) / unit;
  }

  const unwatch = watchScene(area, {
    amount: 0.35,
    rewind() {
      clear();
      envelope.hide(gap(letter, "left") + 200);
      parcel.hide(gap(crate, "top") + 210);
    },
    play() {
      wait(envelopeAt, envelope.arrive);
      wait(parcelAt, parcel.drop);
    },
    finish() {
      clear();
      if (motion.matches) {
        envelope.rest();
        parcel.rest();
      } else {
        // The reader was faster: they still come in, but at once.
        envelope.arrive();
        parcel.drop();
      }
    },
  });

  const state = () => ({
    empty: field.matches(":placeholder-shown"),
    valid: field.validity.valid,
  });
  function focus() {
    stroke.draw(field);
    if (motion.matches) return;
    envelope.write(state(), false);
    envelope.open();
  }
  function blur() {
    stroke.erase();
    envelope.close();
  }
  function type() {
    if (!motion.matches) envelope.write(state(), true);
  }

  function point(event: PointerEvent) {
    if (event.pointerType !== "touch" && !motion.matches) parcel.hold();
  }
  function press() {
    parcel.press(true);
  }
  function lift() {
    parcel.press(false);
  }
  function reach() {
    if (!motion.matches && button?.matches(":focus-visible")) parcel.hold();
  }
  function change() {
    if (!motion.matches) return;
    envelope.rest();
    parcel.rest();
  }

  field.addEventListener("focus", focus);
  field.addEventListener("blur", blur);
  field.addEventListener("input", type);
  button.addEventListener("pointerenter", point);
  button.addEventListener("pointerleave", parcel.release);
  button.addEventListener("pointercancel", parcel.release);
  button.addEventListener("pointerdown", press);
  button.addEventListener("pointerup", lift);
  button.addEventListener("focus", reach);
  button.addEventListener("blur", parcel.release);
  motion.addEventListener("change", change);
  if (document.activeElement === field) focus();

  return () => {
    clear();
    unwatch();
    envelope.stop();
    parcel.stop();
    stroke.destroy();
    field.removeEventListener("focus", focus);
    field.removeEventListener("blur", blur);
    field.removeEventListener("input", type);
    button.removeEventListener("pointerenter", point);
    button.removeEventListener("pointerleave", parcel.release);
    button.removeEventListener("pointercancel", parcel.release);
    button.removeEventListener("pointerdown", press);
    button.removeEventListener("pointerup", lift);
    button.removeEventListener("focus", reach);
    button.removeEventListener("blur", parcel.release);
    motion.removeEventListener("change", change);
  };
}
