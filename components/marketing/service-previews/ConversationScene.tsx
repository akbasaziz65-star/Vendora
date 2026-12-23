import { Logo } from "@/components/site/Logo";
import styles from "./ConversationScene.module.css";
import { SneakerArt } from "./SneakerArt";
import { order } from "./order";

/** Matches the drawing: white midsole, pale blue strip underneath. */
const answer = "Merhaba! Tabanı beyaz, alt kenarında açık mavi bir şerit var.";

const words = (text: string) =>
  text.split(" ").flatMap((word, i) => [
    i > 0 && " ",
    <span key={i} style={order(i)} className={styles.word}>{word}</span>,
  ]);

/** Question, a look at the product, one bubble that grows into the draft. */
export function ConversationScene() {
  return (
    <div className={styles.scene}>
      <div className={styles.product}>
        <span className={styles.thumb}>
          <svg viewBox="50 8 232 118" fill="none"><SneakerArt /></svg>
          <i />
        </span>
        <span>
          Beyaz Sneaker
          <small>Spor ayakkabı</small>
        </span>
      </div>

      <div className={styles.question}>{words("Ayakkabının tabanı ne renk?")}</div>

      <div className={styles.reply}>
        <span className={styles.avatar}><Logo variant="symbol" tone="light" size="sm" /></span>
        <div className={styles.column}>
          <div className={styles.breath}>
            <div className={styles.bubble}>
              <span className={styles.dots}><i /><i /><i /></span>
              {words(answer)}
            </div>
          </div>
          <span className={styles.draft}>Yanıt taslağı</span>
        </div>
      </div>
    </div>
  );
}
