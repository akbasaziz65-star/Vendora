import { prefersReducedMotion } from "@/lib/motion";
import { isOnScreen, restingBox, type Box } from "./boxes";

/** A photo that has just left the page, and how it was seen. */
type Leaving = { at: string; time: number; box: Box; image: HTMLImageElement; fit: "cover" | "contain"; radius: number };

const leaving = new Map<string, Leaving>();
/** What a frame is receiving. In development React attaches every ref twice. */
const arriving = new WeakMap<HTMLElement, Leaving>();
let forgetting: ReturnType<typeof setTimeout> | undefined;

/**
 * Ref callback for the frame of a photo, on a card of the list
 * (`data-photo-at="card"`) and on the page of the product (`"stage"`). When one
 * page replaces the other, the photo flies from the first place to the second.
 * Nothing waits for it: both pages are what they are, a copy makes the trip.
 */
export function watchPhoto(frame: HTMLElement | null): (() => void) | undefined {
  const id = frame?.dataset.photoId;
  const at = frame?.dataset.photoAt;
  if (!frame || !id || !at) return undefined;
  const found = leaving.get(id);
  const last = found && found.at !== at ? found : arriving.get(frame);
  leaving.delete(id);
  let stop: (() => void) | undefined;
  if (last && performance.now() - last.time < 500 && !prefersReducedMotion()) {
    arriving.set(frame, last);
    stop = travel(last, frame);
  }

  return () => {
    stop?.();
    remember(id, at, frame);
  };
}

const looksOf = (frame: HTMLElement) => ({
  fit: frame.dataset.photoAt === "card" ? ("cover" as const) : ("contain" as const),
  radius: parseFloat(getComputedStyle(frame).borderTopLeftRadius) || 0,
});
const imageIn = (frame: HTMLElement) => Array.from(frame.querySelectorAll("img")).at(-1);

/** React removes the frame right after this, so it is still in its place. */
function remember(id: string, at: string, frame: HTMLElement) {
  const image = imageIn(frame);
  const box = frame.getBoundingClientRect();
  if (!image?.naturalWidth || !isOnScreen(box)) return;
  leaving.set(id, { at, time: performance.now(), box, image, ...looksOf(frame) });
  clearTimeout(forgetting);
  forgetting = setTimeout(() => leaving.clear(), 500);
}

/** Size of the whole photo in a box, seen from its own size. */
const scaleIn = ({ width, height }: Box, image: HTMLImageElement, fit: Leaving["fit"]) =>
  Math[fit === "cover" ? "max" : "min"](width / image.naturalWidth, height / image.naturalHeight);

function travel(from: Leaving, frame: HTMLElement) {
  const target = imageIn(frame);
  if (!target) return undefined;
  let copy: HTMLElement | undefined;
  target.style.opacity = "0";

  function land() {
    target!.style.opacity = "";
    copy?.remove();
    copy = undefined;
  }

  // One frame later the page has its scroll position.
  const start = requestAnimationFrame(() => {
    const box = restingBox(frame);
    if (!isOnScreen(box)) return land();
    const { image } = from;
    const { fit, radius } = looksOf(frame);
    const scale = scaleIn(box, image, fit);
    const width = image.naturalWidth * scale;
    const height = image.naturalHeight * scale;
    const middle = (of: Box) => ({ x: of.left + of.width / 2, y: of.top + of.height / 2 });
    const to = middle(box);
    const by = middle(from.box);
    const grow = scaleIn(from.box, image, from.fit) / scale;
    /** What the box shows of the photo, in the size it has during the trip. */
    const cut = (of: Box, corner: number, size: number) =>
      `inset(${Math.max(0, (height - of.height / size) / 2)}px ${Math.max(0, (width - of.width / size) / 2)}px round ${corner / size}px)`;

    copy = document.createElement("div");
    copy.setAttribute("aria-hidden", "true");
    Object.assign(copy.style, {
      position: "fixed",
      zIndex: "30",
      left: `${to.x - width / 2}px`,
      top: `${to.y - height / 2}px`,
      width: `${width}px`,
      height: `${height}px`,
      pointerEvents: "none",
    });
    // The very element of the last page: it has its picture and loads nothing.
    image.removeAttribute("class");
    image.alt = "";
    Object.assign(image.style, { position: "static", width: "100%", height: "100%", opacity: "1" });
    copy.append(image);
    document.body.append(copy);

    const trip = copy.animate(
      [
        { transform: `translate(${by.x - to.x}px, ${by.y - to.y}px) scale(${grow})`, clipPath: cut(from.box, from.radius, grow) },
        { transform: "none", clipPath: cut(box, radius, 1) },
      ],
      { duration: 620, easing: "cubic-bezier(.3,.05,.12,1)", fill: "forwards" },
    );
    trip.onfinish = () => {
      arriving.delete(frame);
      if (target.complete) return land();
      // The new address may still be loading. The copy covers for it.
      const late = setTimeout(land, 2000);
      const ready = () => {
        clearTimeout(late);
        land();
      };
      target.addEventListener("load", ready, { once: true });
      target.addEventListener("error", ready, { once: true });
    };
  });

  return () => {
    cancelAnimationFrame(start);
    land();
  };
}
