import { prefersReducedMotion } from "@/lib/motion";
import styles from "./SwapLabel.module.css";

/** Places that already showed a text. The first one just stands there. */
const standing = new WeakSet<HTMLElement>();
const easing = "cubic-bezier(.2,.7,.2,1)";

/** Ref callback for the text inside SwapLabel. React mounts a new one per text. */
export function swapLabel(node: HTMLSpanElement | null): (() => void) | undefined {
  const place = node?.parentElement;
  if (!place) return undefined;
  if (standing.has(place) && !prefersReducedMotion()) {
    node.animate([{ opacity: 0, transform: "translateY(75%)" }, { opacity: 1, transform: "none" }], {
      duration: 360,
      delay: 50,
      easing,
      fill: "backwards",
    });
  }
  standing.add(place);

  return () => {
    // Once React is done: is this another text, or has the whole button gone?
    queueMicrotask(() => {
      if (node.isConnected || !place.isConnected || prefersReducedMotion()) return;
      const copy = node.cloneNode(true) as HTMLElement;
      copy.setAttribute("aria-hidden", "true");
      copy.classList.add(styles.gone);
      place.append(copy);
      const farewell = copy.animate(
        [{ opacity: 1, transform: "none" }, { opacity: 0, transform: "translateY(-75%)" }],
        { duration: 200, easing: "ease-in", fill: "forwards" },
      );
      farewell.onfinish = farewell.oncancel = () => copy.remove();
    });
  };
}
