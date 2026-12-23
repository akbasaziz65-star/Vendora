import { createLoop, isSettled, spring, stepSpring } from "@/lib/motion";

const amountFormat = new Intl.NumberFormat("tr-TR");
const countStart = 1700;
const countTime = 2200;

/** Box inside the stage from layout alone: running transforms do not count. */
function restingBox({ offsetLeft, offsetTop, offsetWidth, offsetHeight }: HTMLElement) {
  return { left: offsetLeft, top: offsetTop, width: offsetWidth, height: offsetHeight };
}

/** Center and reach of the color wave, measured from the icon box itself. */
function placeWave(surface: HTMLElement) {
  const tile = surface.firstElementChild;
  if (!(tile instanceof HTMLElement)) return;
  const x = tile.offsetLeft + tile.offsetWidth / 2 + surface.clientLeft;
  const y = tile.offsetTop + tile.offsetHeight / 2 + surface.clientTop;
  const { offsetWidth: width, offsetHeight: height } = surface;
  const radius = Math.hypot(Math.max(x, width - x), Math.max(y, height - y)) + 1;
  // The same center seen from each line of text, for its light copy.
  const lines = Array.from(surface.querySelectorAll<HTMLElement>("p"), (line) => ({
    line,
    x: x - surface.clientLeft - line.offsetLeft,
    y: y - surface.clientTop - line.offsetTop,
  }));
  surface.style.setProperty("--wave-at", `${x}px ${y}px`);
  surface.style.setProperty("--wave-reach", `${radius.toFixed(1)}px`);
  for (const { line, x: left, y: top } of lines) {
    line.style.setProperty("--wave-at", `${left}px ${top}px`);
  }
}

/** Tilt of the five cards and the round lens, together in one frame loop. */
function followPointer(stage: HTMLElement, canMove: () => boolean) {
  const lens = stage.querySelector<HTMLElement>("[data-lens]");
  const cards = Array.from(stage.querySelectorAll<HTMLElement>("figure, ul > li")).flatMap(
    (item) => {
      const surface = item.querySelector<HTMLElement>("[data-variant]");
      if (!surface) return [];
      const main = item.tagName === "FIGURE";
      return [{ item, surface, main, limit: main ? 5 : 8, x: spring(), y: spring(), moving: false }];
    },
  );
  const pointer = { x: 0, y: 0 };
  const at = { x: 0, y: 0 };
  const size = spring();
  let hovered: (typeof cards)[number] | undefined;

  const loop = createLoop((dt) => {
    // Read once, before the first write of the frame.
    const origin = stage.getBoundingClientRect();
    const box = hovered && restingBox(hovered.item);
    const x = pointer.x - origin.left;
    const y = pointer.y - origin.top;

    if (hovered && size.value < 0.02) Object.assign(at, { x, y });
    const follow = 1 - Math.exp(-dt * 28);
    const stepX = (x - at.x) * follow;
    const stepY = (y - at.y) * follow;
    at.x += stepX;
    at.y += stepY;
    // Speed only makes the lens a touch larger, so it stays a true circle.
    const speed = Math.min(1, Math.hypot(stepX, stepY) / dt / 1800);
    const wanted = hovered ? 1 + 0.12 * speed : 0;
    stepSpring(size, wanted, hovered ? 320 : 480, hovered ? 0.7 : 1, dt);
    if (lens) {
      lens.style.transform = `translate(${at.x.toFixed(1)}px, ${at.y.toFixed(1)}px) scale(${Math.max(0, size.value).toFixed(3)})`;
    }

    let busy =
      !isSettled(size, wanted, 0.005) || Math.hypot(x - at.x, y - at.y) > 0.2;

    for (const card of cards) {
      let tiltX = 0;
      let tiltY = 0;
      if (card === hovered && box) {
        const dx = ((x - box.left) / box.width - 0.5) * 2;
        const dy = ((y - box.top) / box.height - 0.5) * 2;
        const distance = Math.hypot(dx, dy) || 1;
        // Calm in the middle, strongest at the edges and never past them.
        const angle = (Math.min(1, distance) ** 1.5 * card.limit) / distance;
        tiltX = dy * angle;
        tiltY = -dx * angle;
        card.moving = true;
      }
      if (!card.moving) continue;
      stepSpring(card.x, tiltX, card.main ? 110 : 190, 0.62, dt);
      stepSpring(card.y, tiltY, card.main ? 110 : 190, 0.62, dt);
      const settled = isSettled(card.x, tiltX, 0.02) && isSettled(card.y, tiltY, 0.02);
      if (!settled) busy = true;
      if (settled && card !== hovered) {
        rest(card);
        continue;
      }
      const angle = Math.hypot(card.x.value, card.y.value);
      card.surface.style.rotate =
        angle < 0.01
          ? "none"
          : `${card.x.value.toFixed(3)} ${card.y.value.toFixed(3)} 0 ${angle.toFixed(3)}deg`;
      card.surface.style.setProperty("--lean-x", (-card.y.value / card.limit).toFixed(3));
      card.surface.style.setProperty("--lean-y", (card.x.value / card.limit).toFixed(3));
    }
    return busy;
  });

  function rest(card: (typeof cards)[number]) {
    card.moving = false;
    Object.assign(card.x, spring());
    Object.assign(card.y, spring());
    card.surface.style.rotate = "";
    card.surface.style.removeProperty("--lean-x");
    card.surface.style.removeProperty("--lean-y");
  }

  function move(event: PointerEvent) {
    if (event.pointerType === "touch" || !canMove()) return;
    pointer.x = event.clientX;
    pointer.y = event.clientY;
    const target = event.target instanceof Element ? event.target : null;
    const next = cards.find(({ item }) => item.contains(target));
    if (next !== hovered) {
      hovered = next;
      if (next && !next.main) placeWave(next.surface);
    }
    if (hovered || size.value > 0) loop.start();
  }

  function leave() {
    if (!hovered) return;
    hovered = undefined;
    loop.start();
  }

  stage.addEventListener("pointermove", move, { passive: true });
  stage.addEventListener("pointerleave", leave);
  stage.addEventListener("pointercancel", leave);

  function reset() {
    loop.stop();
    hovered = undefined;
    cards.forEach(rest);
    Object.assign(size, spring());
    if (lens) lens.style.transform = "";
  }

  return {
    reset,
    destroy() {
      reset();
      stage.removeEventListener("pointermove", move);
      stage.removeEventListener("pointerleave", leave);
      stage.removeEventListener("pointercancel", leave);
    },
  };
}

/** Counts up once and always ends on the exact total. */
function countSales(node: HTMLElement) {
  const total = Number(node.dataset.salesTotal);
  const write = (amount: number) => {
    node.textContent = `₺\u00a0${amountFormat.format(amount)}`;
  };
  const start = performance.now() + countStart;
  let last = 0;
  write(0);

  const loop = createLoop(() => {
    const progress = Math.min(1, Math.max(0, (performance.now() - start) / countTime));
    // Gathers speed first, then takes long to come to rest.
    const amount = Math.round(total * (1 - (1 - progress ** 1.6) ** 3.2));
    if (amount !== last) write((last = amount));
    return progress < 1;
  });
  loop.start();
  return () => {
    loop.stop();
    write(total);
  };
}

/**
 * Plays the visual when a fifth of it is in view and rewinds it once it has
 * left the screen completely. A partly visible stage is never reset.
 */
export function watchStage(stage: HTMLDivElement | null) {
  if (!stage) return undefined;
  const center = stage.querySelector("figure");
  if (!center || !("IntersectionObserver" in window)) {
    stage.dataset.phase = "still";
    return undefined;
  }

  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const amount = center.querySelector<HTMLElement>("[data-sales-total]");
  const pointer = followPointer(stage, () => stage.dataset.phase === "playing");
  let stopCounter: (() => void) | undefined;
  let visible = false;

  function rewind(phase: "waiting" | "still") {
    if (!stage) return;
    stopCounter?.();
    stopCounter = undefined;
    pointer.reset();
    stage.dataset.phase = phase;
  }

  function play() {
    if (!stage || !center || stage.dataset.phase === "playing") return;
    // All reads first: how far each card is from the middle of the main card.
    const origin = restingBox(center);
    const items = Array.from(stage.querySelectorAll<HTMLElement>("ul > li"), (item) => ({
      item,
      box: restingBox(item),
    }));
    for (const { item, box } of items) {
      const x = origin.left - box.left + (origin.width - box.width) / 2;
      const y = origin.top - box.top + (origin.height - box.height) / 2;
      item.style.setProperty("--launch-x", `${x}px`);
      item.style.setProperty("--launch-y", `${y}px`);
    }
    stage.dataset.phase = "playing";
    if (amount) stopCounter = countSales(amount);
  }

  function update() {
    if (motion.matches) rewind("still");
    else if (visible) play();
  }

  const observer = new IntersectionObserver(
    (entries) => {
      const entry = entries[entries.length - 1];
      visible = entry.intersectionRatio >= 0.2;
      if (!entry.isIntersecting && !motion.matches) rewind("waiting");
      else update();
    },
    { threshold: [0, 0.2] },
  );
  motion.addEventListener("change", update);
  stage.dataset.observed = "true";
  observer.observe(stage);
  return () => {
    observer.disconnect();
    motion.removeEventListener("change", update);
    pointer.destroy();
    stopCounter?.();
    stage.dataset.phase = "waiting";
  };
}
