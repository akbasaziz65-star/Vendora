import { createLoop, isSettled, spring, stepSpring, type Spring } from "@/lib/motion";

/** Distance in px at which a plus button starts to feel the pointer. */
const reach = 110;

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));
const smooth = (value: number) => {
  const t = clamp(value, 0, 1);
  return t * t * (3 - 2 * t);
};
const px = (value: number) => `${value.toFixed(2)}px`;

function set(state: Spring, value: number) {
  state.value = value;
  state.velocity = 0;
}

function createRow(item: HTMLLIElement) {
  const find = (name: string) => item.querySelector<HTMLElement>(`[data-${name}]`)!;
  return {
    item,
    head: find("row"),
    toggle: find("toggle"),
    disc: find("disc"),
    rings: Array.from(item.querySelectorAll<HTMLElement>("[data-ring]")),
    open: item.dataset.open === "true",
    effects: [] as Animation[],
    /* Geometry inside the list, refreshed by the ResizeObserver. */
    top: 0,
    bottom: 0,
    centerX: 0,
    centerY: 0,
    /* 0 to 1: how much the row belongs to the pointer. */
    on: spring(),
    pullX: spring(),
    pullY: spring(),
    painted: false,
  };
}
type Row = ReturnType<typeof createRow>;

/** Squeeze, spring and two thin rings. Starts from the size on screen. */
function pressToggle(row: Row, opened: boolean) {
  const { scale } = getComputedStyle(row.disc);
  const from = scale === "none" ? "1" : scale;
  for (const effect of row.effects) effect.cancel();
  row.effects = [
    row.disc.animate(
      {
        scale: opened ? [from, ".84", "1.1", ".97", "1"] : [from, ".9", "1.045", "1"],
        offset: opened ? [0, 0.2, 0.52, 0.78, 1] : [0, 0.26, 0.62, 1],
      },
      { duration: opened ? 640 : 460, easing: "ease-in-out" },
    ),
    ...row.rings.map((ring, i) =>
      ring.animate(
        opened
          ? { scale: [0.9, i ? 1.95 : 1.55], opacity: [i ? 0.45 : 0.95, 0] }
          : { scale: [i ? 1.6 : 1.35, 0.96], opacity: [0, i ? 0.3 : 0.7, 0] },
        {
          duration: opened ? 700 + i * 220 : 380 + i * 80,
          delay: opened ? 90 + i * 100 : 0,
          easing: opened ? "cubic-bezier(.15, .6, .3, 1)" : "ease-in",
        },
      ),
    ),
  ];
}

/**
 * Everything in the list that follows the pointer or a real row: the white
 * surface, the depth of the row under it, the pull of the plus buttons and the
 * line that marks the open service.
 *
 * Surface and line are stored as distances to the row they belong to, and those
 * distances spring to zero. A row that grows or moves therefore carries them
 * along in the same frame, and a new target keeps position and speed.
 */
export function attachServiceMotion(list: HTMLDivElement | null) {
  if (!list) return;
  const root = list;
  const surface = root.querySelector<HTMLElement>("[data-surface]")!;
  const sheet = surface.firstElementChild as HTMLElement;
  const line = root.querySelector<HTMLElement>("[data-line]")!;
  const [stroke, dot] = Array.from(line.children) as HTMLElement[];
  const rows = Array.from(root.querySelectorAll<HTMLLIElement>("li[data-open]"), createRow);
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const compact = window.matchMedia("(width < 64rem)");

  /* Pointer. `speed` is its vertical speed in px/s. */
  let pointer: { x: number; y: number } | undefined;
  let last = { y: 0, time: 0, speed: 0 };
  let width = 1;

  /* Surface. `home` stays set while the surface fades out. */
  let hover: Row | undefined;
  let home: Row | undefined;
  let heading = 1;
  const top = spring();
  const bottom = spring();
  const shade = spring();
  const spread = spring(1);
  const lookX = spring();
  const lookY = spring();

  /* Line. `seat` is the row it hangs on, `active` the one it should reach. */
  let active: Row | undefined;
  let seat: Row | undefined;
  const offset = spring();
  const fold = spring(1); /* 0 full line, 1 a dot at the right end */
  const show = spring();
  const stretch = spring();

  /* The pressed heading that must not leave its place on a small screen. */
  let held: { item: HTMLElement; top: number; until: number } | undefined;

  function measure() {
    width = root.offsetWidth || 1;
    for (const row of rows) {
      row.top = row.item.offsetTop;
      row.bottom = row.top + row.item.offsetHeight;
      row.centerX = row.toggle.offsetLeft + row.head.offsetLeft + row.toggle.offsetWidth / 2;
      row.centerY =
        row.top + row.head.offsetTop + row.toggle.offsetTop + row.toggle.offsetHeight / 2;
    }
  }

  function paintSurface() {
    surface.style.opacity = clamp(shade.value, 0, 1).toFixed(3);
    if (!home) return;
    const y = home.top + 4 + top.value;
    const height = Math.max(28, home.bottom - 4 + bottom.value - y);
    // Gives way at the sides in the middle of a fast change.
    const speed = Math.abs(top.velocity + bottom.velocity) / 2;
    const narrow = spread.value - Math.min(0.045, speed / 24000);
    surface.style.transform = `translateY(${px(y)})`;
    surface.style.height = px(height);
    sheet.style.transform =
      `perspective(900px) rotateX(${(lookY.value * -1.7).toFixed(3)}deg) ` +
      `rotateY(${(lookX.value * 1.3).toFixed(3)}deg) scaleX(${narrow.toFixed(4)})`;
  }

  function paintRow(row: Row) {
    const idle = !row.on.value && !row.pullX.value && !row.pullY.value;
    if (idle && !row.painted) return;
    row.painted = !idle;
    const { style } = row.head;
    if (idle) {
      for (const name of ["--on", "--px", "--py"]) style.removeProperty(name);
      row.toggle.style.removeProperty("translate");
      return;
    }
    style.setProperty("--on", row.on.value.toFixed(3));
    style.setProperty("--px", (row.on.value * lookX.value).toFixed(3));
    style.setProperty("--py", (row.on.value * lookY.value).toFixed(3));
    row.toggle.style.translate = `${px(row.pullX.value)} ${px(row.pullY.value)}`;
  }

  function paintLine() {
    const visible = clamp(show.value, 0, 1);
    const folded = clamp(fold.value, 0, 1);
    const size = smooth((folded - 0.45) / 0.55) * visible;
    const tall = 1 + Math.max(-0.4, stretch.value);
    line.style.transform = `translateY(${px((seat?.bottom ?? 0) - 1.5 + offset.value)})`;
    stroke.style.transform = `scaleX(${((1 - folded) * Math.min(1, visible * 4)).toFixed(4)})`;
    dot.style.transform = `scale(${(size / Math.sqrt(tall)).toFixed(3)}, ${(size * tall).toFixed(3)})`;
  }

  function step(dt: number) {
    // Reads first, all writes at the end.
    const box = pointer && root.getBoundingClientRect();
    const x = pointer && box ? pointer.x - box.left : 0;
    const y = pointer && box ? pointer.y - box.top : 0;
    let moving = false;

    function run(state: Spring, target: number, stiffness: number, ratio: number, tolerance: number) {
      stepSpring(state, target, stiffness, ratio, dt);
      if (isSettled(state, target, tolerance)) set(state, target);
      else moving = true;
    }

    // The edge in front is quick, the other one is dragged along.
    const down = heading > 0;
    run(top, 0, down ? 200 : 420, down ? 0.88 : 0.76, 0.1);
    run(bottom, 0, down ? 420 : 200, down ? 0.76 : 0.88, 0.1);
    run(shade, hover ? 1 : 0, hover ? 260 : 120, 1, 0.004);
    run(spread, 1, 240, 0.66, 0.0005);
    run(lookX, hover ? clamp((2 * x) / width - 1, -1, 1) : 0, 130, 0.72, 0.003);
    run(
      lookY,
      hover ? clamp((2 * (y - hover.top)) / (hover.bottom - hover.top) - 1, -1, 1) : 0,
      130, 0.72, 0.003,
    );

    for (const row of rows) {
      run(row.on, row === hover ? 1 : 0, 210, 0.7, 0.003);
      const dx = x - row.centerX;
      const dy = y - row.centerY;
      const near = pointer ? Math.max(0, 1 - Math.hypot(dx, dy) / reach) : 0;
      const force = near * near * 0.34;
      run(row.pullX, dx * force, 280, 0.52, 0.02);
      run(row.pullY, dy * force, 280, 0.52, 0.02);
    }

    if (active && seat !== active) {
      if (!seat || show.value < 0.05) {
        // Nothing to travel from: it is drawn in place.
        seat = active;
        set(offset, 0);
        set(fold, 1);
      } else if (fold.value > 0.9) {
        offset.value += seat.bottom - active.bottom;
        seat = active;
      }
    }
    const folded = !active || seat !== active || Math.abs(offset.value) > 12;
    run(fold, folded ? 1 : 0, folded ? 520 : 170, 1, 0.002);
    run(show, active ? 1 : 0, active ? 420 : 240, 1, 0.004);
    run(offset, 0, 210, 0.78, 0.1);
    // Barely damped, so a sudden stop turns the long drop into a flat one.
    run(stretch, Math.min(1.4, Math.abs(offset.velocity) / 700), 620, 0.36, 0.004);

    paintSurface();
    rows.forEach(paintRow);
    paintLine();
    return moving || (active !== undefined && seat !== active);
  }

  const loop = createLoop(step);

  /** Final values at once: reduced motion and the first paint. */
  function settle() {
    loop.stop();
    hover = home = undefined;
    pointer = undefined;
    for (const state of [top, bottom, shade, lookX, lookY, offset, stretch]) set(state, 0);
    set(spread, 1);
    for (const row of rows) {
      for (const state of [row.on, row.pullX, row.pullY]) set(state, 0);
      for (const effect of row.effects) effect.cancel();
      row.effects = [];
      paintRow(row);
    }
    seat = active;
    set(fold, active ? 0 : 1);
    set(show, active ? 1 : 0);
    paintSurface();
    paintLine();
  }

  function update() {
    const playing = root.dataset.play === "true";
    const changed = rows.filter((row) => row.open !== (row.item.dataset.open === "true"));
    for (const row of changed) row.open = !row.open;
    const target = playing ? rows.find((row) => row.open) : undefined;
    const pressed = changed.find((row) => row.open) ?? changed[0];
    active = target;

    if (motion.matches) return settle();
    if (!playing) {
      // Off the screen or before the entrance: nothing to see yet.
      seat = undefined;
      set(show, 0);
      set(fold, 1);
      paintLine();
      return;
    }
    if (pressed) pressToggle(pressed, pressed.open);
    loop.start();
  }

  function follow(event: PointerEvent) {
    if (motion.matches || event.pointerType === "touch") return;
    if (!(event.target instanceof Element)) return;

    const elapsed = (event.timeStamp - last.time) / 1000;
    if (elapsed > 0.004) {
      const speed = elapsed < 0.1 ? (event.clientY - last.y) / elapsed : 0;
      last = { y: event.clientY, time: event.timeStamp, speed };
    }
    pointer = { x: event.clientX, y: event.clientY };

    const item = event.target.closest("li[data-open]");
    const row = rows.find((entry) => entry.item === item);
    if (row && row !== hover) {
      const box = root.getBoundingClientRect();
      if (home && shade.value > 0.05) {
        heading = Math.sign(row.top - home.top) || heading;
        // Same place on screen, now seen from the new row.
        top.value += home.top - row.top;
        bottom.value += home.bottom - row.bottom;
        const push = clamp(last.speed * 0.3, -700, 700);
        top.velocity += push;
        bottom.velocity += push;
      } else {
        // Opens around the point where the pointer came in.
        const y = clamp(event.clientY - box.top, row.top + 30, row.bottom - 30);
        heading = y > (row.top + row.bottom) / 2 ? -1 : 1;
        set(top, y - 26 - row.top);
        set(bottom, y + 26 - row.bottom);
        set(spread, 0.9);
        sheet.style.transformOrigin = `${px(event.clientX - box.left)} 50%`;
      }
      hover = home = row;
    }
    loop.start();
  }

  function leave() {
    hover = undefined;
    pointer = undefined;
    loop.start();
  }

  /** Remembers where the pressed row is before React changes the heights. */
  function hold(event: MouseEvent) {
    if (!compact.matches || !(event.target instanceof Element)) return;
    const item = event.target.closest("button") && event.target.closest<HTMLElement>("li[data-open]");
    if (!item) return;
    held = { item, top: item.getBoundingClientRect().top, until: performance.now() + 640 };
  }
  const release = () => {
    held = undefined;
  };

  /** Runs after layout and before paint, so nothing lags behind a panel. */
  function resized() {
    measure();
    if (held) {
      const shift = held.item.getBoundingClientRect().top - held.top;
      if (performance.now() > held.until) release();
      // "instant" overrides the smooth scrolling of the page.
      else if (Math.abs(shift) >= 1) window.scrollBy({ top: shift, behavior: "instant" });
    }
    paintSurface();
    paintLine();
  }

  const changes = new MutationObserver(update);
  changes.observe(root, {
    subtree: true,
    attributes: true,
    attributeFilter: ["data-open", "data-play"],
  });
  const resize = typeof ResizeObserver === "undefined" ? undefined : new ResizeObserver(resized);
  resize?.observe(root);
  for (const row of rows) resize?.observe(row.item);

  root.addEventListener("pointermove", follow);
  // Also when a row slides under a pointer that does not move.
  root.addEventListener("pointerover", follow);
  root.addEventListener("pointerleave", leave);
  root.addEventListener("pointercancel", leave);
  root.addEventListener("click", hold);
  window.addEventListener("wheel", release, { passive: true });
  window.addEventListener("touchmove", release, { passive: true });
  motion.addEventListener("change", settle);

  measure();
  update();

  return () => {
    active = undefined;
    settle();
    changes.disconnect();
    resize?.disconnect();
    root.removeEventListener("pointermove", follow);
    root.removeEventListener("pointerover", follow);
    root.removeEventListener("pointerleave", leave);
    root.removeEventListener("pointercancel", leave);
    root.removeEventListener("click", hold);
    window.removeEventListener("wheel", release);
    window.removeEventListener("touchmove", release);
    motion.removeEventListener("change", settle);
  };
}
