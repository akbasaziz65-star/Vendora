import Link from "next/link";
import { Reveal } from "@/components/marketing/Reveal";
import { order } from "@/components/marketing/service-previews/order";
import { cx } from "@/lib/cx";
import { panelRoutes } from "./navigation";
import { BarsScene, CameraScene, ChatScene, TrayScene } from "./overview/ShortcutScenes";
import { ShortcutStage } from "./overview/ShortcutStage";
import styles from "./Shortcuts.module.css";

/** `topic` is the part of the page that holds the same thing and answers. */
const shortcuts = [
  { label: "Fotoğraf yükle", href: panelRoutes.listings, scene: CameraScene, topic: "listings", main: true },
  { label: "Onay kuyruğu", href: panelRoutes.queue, scene: TrayScene, topic: "queue" },
  { label: "Sorular", href: panelRoutes.questions, scene: ChatScene, topic: "answers" },
  { label: "Haftalık özet", href: panelRoutes.summary, scene: BarsScene, topic: "summary" },
];

export function Shortcuts() {
  return (
    <Reveal className={cx(styles.block, "mt-6")}>
      <ShortcutStage className={cx(styles.shortcuts, "grid grid-cols-2 gap-4 md:grid-cols-4")}>
        {shortcuts.map(({ label, href, scene: Scene, topic, main }, i) => (
          <li key={href} className={styles.item} style={order(i)}>
            <Link
              href={href}
              data-topic={topic}
              className={cx(
                styles.action,
                "raise press isolate flex h-full min-h-16 items-center gap-3 rounded-lg p-3 text-sm leading-snug font-medium",
                main ? "bg-accent" : "bg-card",
              )}
            >
              <span aria-hidden="true" data-wave="" className={cx(styles.wave, main && styles.waveOnAccent)} />
              <span aria-hidden="true" data-tile="" className={styles.tile}>
                <span className={cx(styles.disc, main ? "bg-card" : "bg-dark text-white")}>
                  <Scene />
                </span>
              </span>
              <span className={styles.label}>{label}</span>
            </Link>
          </li>
        ))}
      </ShortcutStage>
    </Reveal>
  );
}
