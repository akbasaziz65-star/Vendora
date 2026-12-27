import type { CSSProperties } from "react";
import { order } from "@/components/marketing/service-previews/order";
import { StarIcon } from "../icons";
import styles from "./Thinking.module.css";

const words = "Yanıt hazırlanıyor… Yaklaşık 20 saniyeyi geçmez.".split(" ");

/**
 * Stands where the answer will stand, and only while it is really awaited.
 * Three lights circle the star, fall into it and let it shine up. The answer
 * takes over the same star, see AgentMessage.
 */
export function Thinking() {
  return (
    <div className={styles.row}>
      <span aria-hidden="true" className={styles.stage}>
        <span className={styles.halo} />
        <StarIcon className={styles.star} />
        {[0, 120, 240].map((angle) => (
          <i key={angle} className={styles.light} style={{ "--angle": `${angle}deg` } as CSSProperties} />
        ))}
      </span>
      <p className="min-w-0 pt-1.5 text-sm text-body">
        {words.map((word, index) => (
          <span key={index} className={styles.word} style={order(index)}>{word} </span>
        ))}
      </p>
    </div>
  );
}
