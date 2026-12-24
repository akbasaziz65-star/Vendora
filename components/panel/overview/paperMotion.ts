import { watchPointer } from "./pointer";
import { createPose } from "./pose";
import { onSignal } from "./signals";

/**
 * Ref callback for PaperStack. The sheets turn towards the mouse on the card
 * and swing back once it leaves. When the link of the card is pointed at or
 * has the keyboard focus, the front sheet comes forward and its clock runs on.
 * The card itself, its text and its link never move.
 */
export function watchPapers(scene: HTMLElement | null): (() => void) | undefined {
  const card = scene?.closest<HTMLElement>("[data-card]");
  if (!scene || !card) return undefined;
  const link = card.querySelector("a");
  const off = new AbortController();
  const { signal } = off;

  const pose = createPose(scene, {
    "look-x": [85, 0.38],
    "look-y": [85, 0.38],
    fan: [170, 0.36],
    lift: [120, 0.5],
  });

  /** Mouse on the card, mouse or focus on the link, shortcut pointed at. */
  const reasons = { card: false, link: false, focus: false, call: false };

  function because(reason: keyof typeof reasons, on: boolean) {
    if (reasons[reason] === on) return;
    reasons[reason] = on;
    const asked = reasons.link || reasons.focus;
    pose.to({
      fan: asked ? 1 : reasons.call ? 0.85 : reasons.card ? 0.4 : 0,
      lift: asked ? 1 : reasons.call ? 0.45 : 0,
    });
  }

  const unwatch = watchPointer(card, (x, y, here) => {
    because("card", here);
    pose.to({ "look-x": x, "look-y": y });
  });
  const unsubscribe = onSignal("queue", (on) => because("call", on));

  if (link) {
    const enter = ({ pointerType }: PointerEvent) => because("link", pointerType !== "touch");
    link.addEventListener("pointerenter", enter, { signal });
    link.addEventListener("pointerleave", () => because("link", false), { signal });
    link.addEventListener("focus", () => because("focus", link.matches(":focus-visible")), { signal });
    link.addEventListener("blur", () => because("focus", false), { signal });
  }

  return () => {
    off.abort();
    unwatch();
    unsubscribe();
    pose.destroy();
  };
}
