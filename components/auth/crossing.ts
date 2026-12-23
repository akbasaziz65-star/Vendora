import { smooth } from "@/components/marketing/geometry";
import { createGlide } from "@/components/marketing/glide";
import { createLoop } from "@/lib/motion";
import { closeGate, openGate } from "./authGate";
import { authPageNames, pageAt, sideOf } from "./authPages";
import type { AuthPageName } from "./authPages";
import type { Scene } from "./authScene";
import { createDeck } from "./deckMotion";
import { createPanel } from "./panelMotion";
import { createPill } from "./pillMotion";
import { createRows } from "./rowsMotion";
import { createTitle } from "./titleMotion";
import { createWipe } from "./wipeMotion";

/** Seconds from the login to the sign-up page. The way back is a bit shorter. */
const trip = { wide: 0.96, narrow: 0.68 };
const wayBack = 0.93;
/** Top speed of a glide over the distance 1 in one second. */
const peak = 1.875;
/** Speed at the start, in ways per second. The heavy panel first gives way to
 *  the other side by a few px, the wipe has to come in from outside. */
const kickOff = { wide: -0.22, narrow: 0.35 };
/** The gate opens after this time even if no frame was drawn, in ms. */
const patience = 1500;
/** How the rows of the form follow, in px. */
const pull = { wide: 22, narrow: 52 };

/**
 * The trip between the login and the sign-up page.
 *
 * There is one number, `way`: 0 is the login page, 1 the sign-up page. Panel,
 * form column, cards, heading, switch and wipe are drawn from it and its speed,
 * so nothing can run out of step. A new choice in the middle bends the same
 * movement around: it never restarts, jumps or plays backwards.
 *
 * The old form stays complete until the panel or the wipe covers it. Only then
 * the gate lets the router put the new one in its place. If that page is late,
 * the movement slows down and waits there, in front of the form.
 */
export function attachCrossing(shell: HTMLElement) {
  const wide = window.matchMedia("(min-width: 64rem)");
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const side = () => sideOf(shell.dataset.auth as AuthPageName);

  const panel = createPanel(shell);
  const wipe = createWipe(shell);
  const parts = [panel, wipe, createDeck(shell), createTitle(shell), createPill(shell)];
  const rows = createRows(shell.querySelector("main")!);

  const way = createGlide(side());
  const scene: Scene = {
    at: way.value,
    pace: 0,
    push: 0,
    goal: way.value,
    shown: way.value,
    time: 0,
    wide: wide.matches,
  };
  let hidden = 0.42; /* the form is covered from here to 1 - hidden */
  let rate = 1; /* below 1 while the trip waits for its page */
  let stale = false; /* the layout has changed */
  let plain = false; /* the browser animates this page change itself */
  let timer = 0;

  function measure() {
    stale = false;
    scene.wide = wide.matches;
    for (const part of parts) part.measure(scene.wide);
    hidden = (scene.wide ? panel : wipe).cover();
  }

  const rowPull = () =>
    scene.wide
      ? -pull.wide * scene.pace
      : // The wipe pushes the old form ahead and draws the new one after it.
        pull.narrow * (scene.shown - scene.at);

  const loop = createLoop((dt) => {
    if (stale) measure();
    const { goal } = scene;
    const waiting = goal !== scene.shown;
    if (waiting && (goal ? way.value > hidden : way.value < 1 - hidden)) openGate();

    // Room until the old form would come out again on the other side.
    const room = goal ? 1 - hidden - way.value : way.value - hidden;
    const brake = waiting ? smooth(room / (0.5 - hidden)) : 1;
    rate = Math.min(brake, rate + (1 - rate) * (1 - Math.exp(-9 * dt)));
    way.step(dt * rate);

    const pace = (way.speed * rate * (scene.wide ? trip.wide : trip.narrow)) / peak;
    scene.push = (pace - scene.pace) / Math.max(dt, 1 / 240);
    scene.pace = pace;
    scene.at = way.value;
    scene.time += dt;

    let moving = !way.resting;
    if (!moving && shell.dataset.crossing === "moving") shell.dataset.crossing = "settling";
    for (const part of parts) if (part.step(scene, dt)) moving = true;
    rows.pull(rowPull());
    if (!moving) settle();
    return moving;
  });

  /** From here on the stylesheet holds everything in its place. */
  function settle() {
    delete shell.dataset.crossing;
    rate = 1;
    scene.at = way.value;
    scene.pace = scene.push = 0;
    for (const part of parts) part.clear();
  }

  /** Straight to the end: another layout, less motion, or no more page. */
  function halt() {
    loop.stop();
    window.clearTimeout(timer);
    openGate();
    way.set(scene.goal);
    settle();
    rows.clear();
  }

  /** Sets off for a page, from wherever the trip is right now. */
  function head(goal: number) {
    if (goal === scene.goal) return;
    scene.goal = goal;
    plain = false;
    if (reduced.matches) return;

    // Back to the page that is still there: the gate opens as soon as the router
    // has heard of it, so the other page cannot slip through before.
    const back = goal === scene.shown;
    if (!back) closeGate(authPageNames[goal]);
    window.clearTimeout(timer);
    timer = window.setTimeout(openGate, back ? 0 : patience);

    if (shell.dataset.crossing === undefined) measure();
    shell.dataset.crossing = "moving";
    const screen = scene.wide ? "wide" : "narrow";
    if (way.resting) {
      way.speed = goal ? kickOff[screen] : -kickOff[screen];
      scene.time = 0;
    }
    // A shorter way takes less time, but not in proportion: a turn in the
    // middle has to brake first.
    const seconds = trip[screen] * (goal ? 1 : wayBack);
    way.go(goal, seconds * (0.55 + 0.45 * Math.sqrt(Math.abs(goal - way.value))));
    loop.start();
  }

  /** Runs before the router hears of the click. */
  function follow(event: MouseEvent) {
    const link = event.target instanceof Element ? event.target.closest("a") : null;
    // Another tab or window is no trip.
    if (!link || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
      return;
    const page = pageAt(link.href);
    if (!page) return;
    head(sideOf(page));
    // From the end of a long form the way up is part of the trip.
    if (sideOf(page) !== scene.shown && window.scrollY > 0 && !reduced.matches)
      window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function traverse(event: PopStateEvent) {
    const page = pageAt(window.location.href);
    if (!page) return;
    // Some browsers slide the pages themselves on a swipe.
    if (event.hasUAVisualTransition) plain = sideOf(page) !== scene.shown;
    else head(sideOf(page));
  }

  /** The new page is in the document, before it is painted. */
  function arrive() {
    const shown = side();
    if (shown === scene.shown) return;
    scene.shown = shown;
    // Entrances belong to the first visit. Later forms are uncovered instead.
    shell.dataset.entered = "";
    if (plain || reduced.matches) {
      plain = false;
      scene.goal = shown;
      return halt();
    }
    stale = true;
    // Nobody announced this one.
    if (shell.dataset.crossing === undefined) head(shown);
    rows.renew(scene.wide ? undefined : rowPull());
  }

  /** Whoever starts to type gets the form in its place soon. */
  function hurry(event: FocusEvent) {
    if (way.resting || scene.goal !== scene.shown) return;
    if (event.target instanceof HTMLInputElement) way.go(scene.goal, 0.24);
  }

  const pages = new MutationObserver(arrive);
  pages.observe(shell, { attributes: true, attributeFilter: ["data-auth"] });
  const sizes = new ResizeObserver(() => {
    stale = true;
  });
  sizes.observe(shell);
  shell.addEventListener("click", follow);
  shell.addEventListener("focusin", hurry);
  // First in line, because the router renders a step in the history at once.
  window.addEventListener("popstate", traverse, true);
  wide.addEventListener("change", halt);
  reduced.addEventListener("change", halt);

  return () => {
    pages.disconnect();
    sizes.disconnect();
    shell.removeEventListener("click", follow);
    shell.removeEventListener("focusin", hurry);
    window.removeEventListener("popstate", traverse, true);
    wide.removeEventListener("change", halt);
    reduced.removeEventListener("change", halt);
    halt();
    rows.destroy();
  };
}
