import {
  boxIn,
  clamp,
  createFrame,
  shapePaths,
  showPiece,
} from "@/components/marketing/geometry";
import { createGlide } from "@/components/marketing/glide";
import {
  createLoop,
  isSettled,
  prefersReducedMotion,
  spring,
  stepSpring,
} from "@/lib/motion";

/** Light has one speed, on the lines and around the cards: px per second. */
const speed = 1500;
/** It takes a moment to pick that speed up, in px per second squared. */
const thrust = 5200;
/** Its glow covers the way of this many seconds. */
const glow = 0.09;
/** Seconds from the choice until light leaves the switch. */
const lead = 0.11;

/** Corner of a plan card, and the middle of the 2px line on its edge. */
const corner = 28;
const inset = 1;

/** From the switch down, across and down into a card, with round bends. */
function createRoute(from: number, to: number, height: number) {
  const way = to - from;
  const side = Math.sign(way);
  const r = Math.min(14, Math.abs(way) / 2, height / 2);
  const down = height / 2 - r;
  const across = Math.abs(way) - 2 * r;
  const bend = (sweep: boolean) =>
    `a${r} ${r} 0 0 ${Number(sweep)} ${side * r} ${r}`;
  return {
    length: 2 * down + Math.PI * r + across,
    path: `M${from} 0v${down}${bend(side < 0)}h${side * across}${bend(side > 0)}v${down}`,
  };
}

/**
 * The dark pill of the switch. Its two edges are springs of their own, so it
 * stretches toward the other option and draws its tail in. At rest every
 * option has a pill and the styles show the one that is checked.
 */
function createPill(group: HTMLElement) {
  const options = Array.from(
    group.querySelectorAll<HTMLElement>("[data-option]"),
  );
  const chosen = () =>
    options.find((item) => item.querySelector("input")?.checked) ?? options[0];
  const edges = (item: HTMLElement) => ({
    left: item.offsetLeft,
    right: item.offsetLeft + item.offsetWidth,
  });

  const left = spring();
  const right = spring();
  /** How far it gives way when light leaves it or comes back. */
  const dent = spring();
  let option = chosen();
  let place = edges(option);
  let rightward = true;
  let moving = false;

  const style = () =>
    option.querySelector<HTMLElement>("[data-pill]")?.style;

  function clear() {
    for (const name of ["left", "right", "scale"]) style()?.removeProperty(name);
  }

  function wake() {
    if (moving) return;
    moving = true;
    place = edges(option);
    Object.assign(left, spring(place.left));
    Object.assign(right, spring(place.right));
  }

  function draw() {
    const pill = style();
    if (!pill) return;
    pill.left = `${(left.value - place.left).toFixed(2)}px`;
    pill.right = `${(place.right - right.value).toFixed(2)}px`;
    pill.scale = `1 ${(1 - dent.value).toFixed(4)}`;
  }

  function rest() {
    moving = false;
    Object.assign(dent, spring());
    clear();
    option = chosen();
  }

  return {
    rest,
    /** Sets off for the option that is checked now. */
    go() {
      wake();
      clear();
      option = chosen();
      place = edges(option);
      rightward = place.left + place.right > left.value + right.value;
      draw();
    },
    press(force: number) {
      wake();
      dent.velocity = Math.max(dent.velocity, force);
    },
    /** False when nothing moves any more. */
    step(dt: number) {
      if (!moving) return false;
      const [ahead, behind] = rightward ? [right, left] : [left, right];
      stepSpring(ahead, rightward ? place.right : place.left, 400, 0.74, dt);
      stepSpring(behind, rightward ? place.left : place.right, 210, 0.82, dt);
      stepSpring(dent, 0, 380, 0.4, dt);
      if (
        isSettled(left, place.left, 0.1) &&
        isSettled(right, place.right, 0.1) &&
        isSettled(dent, 0, 0.002)
      ) {
        rest();
        return false;
      }
      draw();
      return true;
    },
  };
}

/** Middle of the chosen option and the strip in which the lines are drawn. */
type Origin = { x: number; strip: DOMRect };

/**
 * One paid card and the light that brings it the new period. The card keeps
 * the old price until the light is there. Then the price turns like the drum
 * of a counter, the card gives way a little, the light runs down both of its
 * edges, and when it passes the twelve months they fill up or fall over.
 */
function createDelivery(
  card: HTMLElement,
  route: SVGGElement | null,
  initial: number,
  /** Lets the pill feel that light leaves or comes back. */
  press: (force: number) => void,
) {
  /** Amount and unit of both periods: the faces of two drums on one axis. */
  const faces = ["monthly", "yearly"].map((period) =>
    Array.from(
      card.querySelectorAll<HTMLElement>(`[data-period="${period}"] > span`),
    ),
  );
  const months = card.querySelector<HTMLElement>("[data-months]");
  const notches = Array.from(months?.children ?? []) as HTMLElement[];
  const runners = Array.from(
    card.querySelectorAll<SVGPathElement>("[data-runner]"),
  );
  const lines = Array.from(route?.querySelectorAll("path") ?? []);
  const spark = route?.querySelector("circle");

  /** 0 is monthly, 1 is yearly: what was chosen, what the card turns to. */
  let chosen = initial;
  let shown = initial;
  let moving = false;

  let light: "off" | "ready" | "out" | "in" = "off";
  let wait = 0;
  /** Both ends of the light on its line, in px, and its speed. */
  let head = 0;
  let tail = 0;
  let pace = 0;
  let length = 0;

  const amount = spring(initial);
  /** Hangs on the amount and comes a little later. */
  const unit = spring(initial);
  const jolt = spring();
  /** Months that are filled, 1 to 12. */
  const level = createGlide(initial ? 12 : 1);
  let untilMonths = 0;

  /** The light on the edge: px from the middle of the upper edge. */
  let frame = createFrame(100, 100, corner, inset);
  let top = 0;
  let ran = Infinity;
  const trail = speed * glow;
  const lap = () => frame.length / 2 + trail;

  let visible = true;
  let size = { width: 0, height: 0 };
  let drum = 30;
  let toMonths = 0;

  function land() {
    shown = chosen;
    jolt.velocity += 64;
    untilMonths = toMonths;
    // Light that is still on the edge keeps running.
    if (ran < lap()) return;
    frame = createFrame(size.width, size.height, corner, inset);
    shapePaths(runners, frame);
    top = frame.nearest({ x: size.width / 2, y: 0 });
    ran = 0;
  }

  function fly(dt: number) {
    if (light === "ready") {
      wait -= dt;
      if (wait > 0) return;
      light = "out";
      press(1.7);
    }
    if (light === "out") {
      // It turns around on the line when the old period is chosen again.
      const due = chosen !== shown;
      pace = clamp(pace + (due ? thrust : -thrust) * dt, -speed, speed);
      head += pace * dt;
      if (head >= length) {
        head = length;
        if (due) {
          land();
          light = "in";
        } else {
          pace = Math.min(0, pace);
        }
      } else if (head <= 0 && !due) {
        light = "off";
        press(0.9);
      }
      tail = clamp(head - pace * glow, 0, length);
    } else if (light === "in") {
      tail += speed * dt;
      if (tail >= length) light = "off";
    }
  }

  function draw() {
    faces.forEach((spans, side) => {
      spans.forEach((span, part) => {
        const angle = ((part ? unit : amount).value - side) * 90;
        const front =
          Math.abs(angle) < 90 ? Math.cos((angle * Math.PI) / 180) : 0;
        span.style.transform =
          `perspective(420px) translateZ(${-drum}px) ` +
          `rotateX(${angle.toFixed(2)}deg) translateZ(${drum}px)`;
        span.style.opacity = (front ** 1.4).toFixed(3);
      });
    });

    // A wave runs with the edge of the filled part and lies down where it
    // stops. On the way back the months fall over one after another.
    const swell = clamp(level.speed / 14, -1, 1);
    notches.forEach((notch, month) => {
      const lit = clamp(level.value - month);
      const gap = (level.value - month - 0.4) / 1.25;
      const near = swell * Math.exp(-gap * gap);
      notch.style.transform =
        `rotate(${(Math.min(0, near) * 34).toFixed(1)}deg) ` +
        `scaleY(${(0.42 + 0.58 * lit + 0.5 * Math.max(0, near)).toFixed(3)})`;
      notch.style.setProperty("--lit", lit.toFixed(3));
    });

    card.style.translate = `0 ${jolt.value.toFixed(2)}px`;

    const onLine = length > 0 && (light === "out" || light === "in");
    route?.toggleAttribute("data-on", onLine);
    if (onLine && lines.length) {
      // A long faint glow and a short bright core behind the same head.
      lines.forEach((line, core) => {
        const far = head + (tail - head) * (core ? 0.45 : 1);
        const dash = Math.abs(head - far);
        const gap = length + 1;
        line.setAttribute("stroke-dasharray", `${dash.toFixed(1)} ${gap.toFixed(1)}`);
        // One full pattern minus the start: some browsers ignore a negative one.
        line.setAttribute(
          "stroke-dashoffset",
          (dash + gap - Math.min(head, far)).toFixed(1),
        );
      });
      const { x, y } = lines[0].getPointAtLength(head);
      spark?.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
      spark?.toggleAttribute("data-gone", light === "in");
    }

    const running = ran < lap();
    runners.forEach((runner, mirrored) => {
      runner.style.visibility = running ? "visible" : "";
      if (!running) return;
      const near = Math.max(0, ran - trail);
      const far = Math.min(ran, frame.length / 2);
      showPiece(runner, frame, mirrored ? top - far : top + near, far - near);
      runner.style.opacity = (1 - (ran / lap()) ** 3).toFixed(3);
    });
  }

  /** Hands over to the styles, which show the checked period. */
  function rest() {
    moving = false;
    light = "off";
    ran = Infinity;
    untilMonths = 0;
    delete card.dataset.turning;
    route?.removeAttribute("data-on");
    card.style.removeProperty("translate");
    for (const element of [...faces.flat(), ...notches]) {
      for (const name of ["transform", "opacity", "--lit"])
        element.style.removeProperty(name);
    }
    for (const runner of runners) runner.style.removeProperty("visibility");
  }

  /** Shows a period at once. */
  function align(period: number) {
    chosen = shown = period;
    for (const drumState of [amount, unit]) Object.assign(drumState, spring(period));
    Object.assign(jolt, spring());
    level.set(period ? 12 : 1);
    rest();
  }

  return {
    align,

    /** Reads the layout. Call it for all cards before the first one moves. */
    measure(origin: Origin | undefined) {
      const box = card.getBoundingClientRect();
      visible = box.bottom > 0 && box.top < window.innerHeight;
      size = { width: card.offsetWidth, height: card.offsetHeight };
      drum = Math.round((faces[0][0]?.offsetHeight ?? 48) * 0.62);
      const down = months ? boxIn(card, months).top : size.height / 2;
      toMonths = (size.width / 2 + down) / speed;

      // Light that is under way stays on its line.
      if (light === "out") return;
      length = 0;
      if (!origin || !lines.length) return;
      const { strip } = origin;
      const line = createRoute(
        origin.x - strip.left,
        box.left + box.width / 2 - strip.left,
        strip.height,
      );
      length = line.length;
      for (const path of lines) path.setAttribute("d", line.path);
    },

    choose(period: number, delay: number) {
      // There are two periods, so a card at rest shows the other one.
      if (!moving) align(1 - period);
      if (!visible) {
        align(period);
        return;
      }
      chosen = period;
      if (chosen === shown) {
        if (light === "ready") light = "off";
      } else if (light !== "out") {
        light = "ready";
        wait = delay;
        head = tail = pace = 0;
      }
      moving = true;
      card.dataset.turning = "";
      draw();
    },

    /** False when nothing moves any more. */
    step(dt: number) {
      if (!moving) return false;
      fly(dt);
      stepSpring(amount, shown, 200, 0.6, dt);
      stepSpring(unit, amount.value, 460, 0.85, dt);
      stepSpring(jolt, 0, 300, 0.42, dt);
      if (untilMonths > 0) {
        untilMonths -= dt;
        if (untilMonths <= 0) level.go(shown ? 12 : 1, shown ? 0.62 : 0.5);
      }
      level.step(dt);
      if (ran < lap()) ran += speed * dt;

      if (
        light === "off" &&
        untilMonths <= 0 &&
        level.resting &&
        ran >= lap() &&
        isSettled(amount, shown, 0.002) &&
        isSettled(unit, shown, 0.002) &&
        isSettled(jolt, 0, 0.05)
      ) {
        align(shown);
        return false;
      }
      draw();
      return true;
    },
  };
}

/**
 * What happens between a click on "Yıllık" and the new prices. The radios hold
 * the period and the styles show it, with or without this file. A change of
 * mind needs no special case: every part turns around from where it is, and
 * light that has not arrived yet goes back into the switch.
 */
export function createPeriodMotion(stage: HTMLElement) {
  const group = stage.querySelector<HTMLElement>("[data-switch]");
  const circuit = stage.querySelector<SVGSVGElement>("[data-circuit]");
  if (!group) return { destroy() {} };

  const period = () =>
    Number(
      group.querySelector<HTMLInputElement>('[value="yearly"]')?.checked ?? 0,
    );
  const pill = createPill(group);
  const deliveries = Array.from(
    stage.querySelectorAll<HTMLElement>("[data-plan]"),
  )
    // The free price does not depend on the period and never moves.
    .filter((card) => card.querySelector("[data-period]"))
    .map((card) =>
      createDelivery(
        card,
        circuit?.querySelector<SVGGElement>(
          `[data-route="${card.dataset.plan}"]`,
        ) ?? null,
        period(),
        pill.press,
      ),
    );

  const loop = createLoop((dt) => {
    let moving = false;
    for (const delivery of deliveries) moving = delivery.step(dt) || moving;
    // After the cards, because their light presses the pill.
    return pill.step(dt) || moving;
  });

  function finish() {
    loop.stop();
    pill.rest();
    for (const delivery of deliveries) delivery.align(period());
  }

  function change({ target }: Event) {
    if (!(target instanceof HTMLInputElement)) return;
    if (target.name !== "billing-period") return;
    // The entrance of the prices must not start again behind the drums.
    stage.dataset.used = "";
    if (prefersReducedMotion()) {
      finish();
      return;
    }

    const option = (target.closest("[data-option]") ?? target).getBoundingClientRect();
    const strip = circuit?.getBoundingClientRect();
    // On small screens there is no room for lines and the cards answer in turn.
    const origin = strip?.height
      ? { x: option.left + option.width / 2, strip }
      : undefined;
    for (const delivery of deliveries) delivery.measure(origin);
    pill.go();
    deliveries.forEach((delivery, i) =>
      delivery.choose(period(), origin ? lead : 0.1 + i * 0.08),
    );
    loop.start();
  }

  let width = window.innerWidth;
  function resize() {
    // Phones also report the address bar, which only changes the height.
    if (window.innerWidth === width) return;
    width = window.innerWidth;
    finish();
  }

  stage.dataset.live = "";
  stage.addEventListener("change", change);
  window.addEventListener("resize", resize);

  return {
    destroy() {
      finish();
      stage.removeEventListener("change", change);
      window.removeEventListener("resize", resize);
      delete stage.dataset.live;
    },
  };
}
