import { prefersReducedMotion } from "@/lib/motion";
import styles from "./Pricing.module.css";

/** Animate the two trails only after a deliberate period change. There is no
 * running timeline or connection to the billing state once the pulses end. */
export function sendPeriodSignal(option: HTMLElement) {
  const plans = option.closest(`.${styles.plans}`);
  const svg = plans?.querySelector<SVGSVGElement>(`.${styles.circuit}`);
  if (!plans || !svg?.animate || !svg.getAnimations || prefersReducedMotion()) return;
  const frame = svg.getBoundingClientRect();
  if (!frame.width || !frame.height) return;
  for (const animation of svg.getAnimations({ subtree: true })) animation.cancel();
  const pill = option.getBoundingClientRect();
  const start = pill.left + pill.width / 2 - frame.left;
  const height = frame.height;

  for (const group of svg.querySelectorAll("g[data-route]")) {
    const card = plans.querySelector(`[data-plan="${group.getAttribute("data-route")}"]`);
    const path = group.querySelector("path");
    const dot = group.querySelector("circle");
    if (!card || !path || !dot) continue;
    const rect = card.getBoundingClientRect();
    const end = rect.left + rect.width / 2 - frame.left;
    path.setAttribute("d", `M${start} 0 C${start} ${height * .72} ${end} ${height * .28} ${end} ${height}`);
    const length = path.getTotalLength();
    // Sample the real connector at equal distances, including the bends.
    const frames = Array.from({ length: 25 }, (_, i) => {
      const { x, y } = path.getPointAtLength(length * i / 24);
      return { transform: `translate(${x}px, ${y}px)` };
    });
    dot.animate(frames, { duration: 450, easing: "cubic-bezier(.37,0,.2,1)" });
  }
  svg.animate([
    { opacity: 0 },
    { opacity: 1, offset: .15 },
    { opacity: 1, offset: .81 },
    { opacity: 0 },
  ], 450);
}
