import { createGlide } from "@/components/marketing/glide";
import { createLoop, isSettled, spring, stepSpring } from "@/lib/motion";

/** Way of a layer in px while the pointer goes from the middle to the edge. */
const cards = [7, 5, 6, 9];
const layers = { far: -6, near: 11, seal: 5 } as const;
/** Turn of the sales card toward the pointer, in degrees. */
const tilt = { x: 6, y: 4.5 };

/**
 * The product has a little depth: under a mouse its layers shift against each
 * other and the sales card looks at the pointer. Touch never moves it, and
 * during a page change it steps back.
 */
export function attachLook(shell: HTMLElement) {
  const panel = shell.querySelector<HTMLElement>("[data-panel]")!;
  const sales = panel.querySelector<HTMLElement>("[data-sales]")!;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const parts = [
    ...Array.from(panel.querySelectorAll("li"), (node, i) => ({ node, way: cards[i] })),
    ...Object.entries(layers).map(([name, way]) => ({
      node: panel.querySelector<HTMLElement>(`[data-${name}]`)!,
      way,
    })),
  ];
  const x = spring();
  const y = spring();
  let toX = 0;
  let toY = 0;

  const loop = createLoop((dt) => {
    if (shell.dataset.crossing === "moving" || reduced.matches) toX = toY = 0;
    stepSpring(x, toX, 64, 0.9, dt);
    stepSpring(y, toY, 64, 0.9, dt);
    const rests = isSettled(x, toX, 0.003) && isSettled(y, toY, 0.003);
    if (rests && !toX && !toY) {
      clear();
      return false;
    }
    for (const { node, way } of parts) {
      node.style.translate = `${(x.value * way).toFixed(2)}px ${(y.value * way).toFixed(2)}px`;
    }
    // One turn around an axis on the card, at right angles to the pointer.
    const turnX = -y.value * tilt.y;
    const turnY = x.value * tilt.x;
    sales.style.rotate = `${turnX.toFixed(3)} ${turnY.toFixed(3)} 0 ${Math.hypot(turnX, turnY).toFixed(3)}deg`;
    return !rests;
  });

  function clear() {
    for (const { node } of parts) node.style.translate = "";
    sales.style.rotate = "";
  }

  function look(event: PointerEvent) {
    if (event.pointerType !== "mouse" || reduced.matches) return;
    const box = panel.getBoundingClientRect();
    toX = ((event.clientX - box.left) / box.width) * 2 - 1;
    toY = ((event.clientY - box.top) / box.height) * 2 - 1;
    loop.start();
  }
  function rest() {
    toX = toY = 0;
    loop.start();
  }

  panel.addEventListener("pointermove", look);
  panel.addEventListener("pointerleave", rest);
  const stopCounting = countSales(panel);
  return () => {
    loop.stop();
    stopCounting();
    clear();
    panel.removeEventListener("pointermove", look);
    panel.removeEventListener("pointerleave", rest);
  };
}

/**
 * The sample amount runs up to its value while the card comes in, once. It
 * starts close to the end: the number keeps its length and the card its size.
 */
function countSales(panel: HTMLElement) {
  const amount = panel.querySelector<HTMLElement>("[data-sales-total]");
  const text = amount?.firstChild;
  const entrance = amount?.closest("figure")?.getAnimations()[0];
  // Too late for a card that is already there, and never without motion.
  if (!amount || !text || !entrance || Number(entrance.currentTime) > 450) return () => {};

  const total = Number(amount.dataset.salesTotal);
  const format = new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 0 });
  const count = createGlide(total * 0.84);
  const write = (value: number) => {
    text.nodeValue = `₺\u00a0${format.format(value)}`;
  };
  const loop = createLoop((dt) => {
    count.step(dt);
    write(count.value);
    return !count.resting;
  });
  count.go(total, 1.25);
  loop.start();
  return () => {
    loop.stop();
    write(total);
  };
}
