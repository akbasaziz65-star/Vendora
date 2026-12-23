import type { ComponentType } from "react";
import { cx } from "@/lib/cx";
import { AlertScene } from "./scenes/AlertScene";
import { ListingScene } from "./scenes/ListingScene";
import { ReplyScene } from "./scenes/ReplyScene";
import { SummaryScene } from "./scenes/SummaryScene";
import { SyncScene } from "./scenes/SyncScene";
import type { ServiceDetails } from "./serviceDetails";
import styles from "./ServiceScene.module.css";

const scenes: Record<ServiceDetails["motion"], ComponentType> = {
  focus: ListingScene,
  nudge: ReplyScene,
  ring: AlertScene,
  grow: SummaryScene,
  turn: SyncScene,
};

/**
 * Plays the scene once each time its card opens, as soon as enough of it is on
 * the screen. A scene that scrolled away rests on its last frame. The scenes
 * are plain CSS on one clock, so nothing here has to be timed.
 */
function watchStage(stage: HTMLDivElement | null) {
  if (!stage) return;
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");

  const observer =
    typeof IntersectionObserver === "undefined"
      ? undefined
      : new IntersectionObserver(
          (entries) => {
            const { boundingClientRect, isIntersecting, intersectionRatio } =
              entries[entries.length - 1];
            if (motion.matches) {
              stage.dataset.play = "still";
            } else if (!boundingClientRect.width) {
              // The card is closed: ready for the next time.
              stage.dataset.play = "waiting";
            } else if (stage.dataset.play === "waiting") {
              if (intersectionRatio >= 0.35) stage.dataset.play = "yes";
            } else if (!isIntersecting) {
              stage.dataset.play = "still";
            }
          },
          { threshold: [0, 0.35] },
        );

  function change() {
    if (motion.matches) stage!.dataset.play = "still";
  }

  if (!observer) stage.dataset.play = "still";
  change();
  observer?.observe(stage);
  motion.addEventListener("change", change);
  return () => {
    observer?.disconnect();
    motion.removeEventListener("change", change);
  };
}

/**
 * An illustration of the task of a service. It holds no words and no figures,
 * so it never looks like product data.
 */
export function ServiceScene({
  motion,
  open,
}: Pick<ServiceDetails, "motion"> & { open: boolean }) {
  const Scene = scenes[motion];

  return (
    <div
      ref={watchStage}
      aria-hidden="true"
      data-part="stage"
      // Only the first value. From here on `watchStage` writes it.
      data-play="waiting"
      className={cx(styles.stage, !open && "hidden")}
    >
      <Scene />
    </div>
  );
}
