import { useState } from "react";
import type { CSSProperties } from "react";
import { order } from "@/components/marketing/service-previews/order";
import { ButtonLink } from "@/components/ui/Button";
import { cx } from "@/lib/cx";
import { money } from "@/lib/panel/format";
import type { ChatMessage } from "@/lib/panel/types";
import { StarIcon } from "../icons";
import { panelRoutes } from "../navigation";
import styles from "./Assistant.module.css";

export function AgentMessage({ week, place, arrival, message: { text, ranking, after, period = week, byModel } }: {
  message: ChatMessage;
  week: string;
  /** Number of the message in its chat. */
  place: number;
  /** `answer` follows the star that has just been thinking, see Thinking.tsx. */
  arrival: "answer" | "kept";
}) {
  // Decided once: a message does not enter again because another one follows.
  const [entrance] = useState(arrival);
  const delay = entrance === "kept" ? Math.min(place, 8) * 45 : 0;
  return (
    <div className={cx(styles[entrance], "flex items-start gap-3")} style={{ "--enter-delay": `${delay}ms` } as CSSProperties}>
      <span aria-hidden="true" className={cx(styles.star, "grid size-9 shrink-0 place-items-center rounded-full bg-card")}>
        <StarIcon className="size-3" />
      </span>
      <div className={cx(styles.words, "min-w-0 flex-1 pt-1.5 text-sm")}>
        <p className="wrap-break-word whitespace-pre-line">{text}</p>
        {ranking && (
          <div className="mt-3 rounded-lg bg-card px-5 py-4">
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 pb-3">
              <h2 className="text-sm font-semibold">En çok satanlar</h2>
              <p className="text-xs text-muted">{period}</p>
            </div>
            <ol className={styles.ranking}>
              {ranking.map(({ name, stock, sold, amount, low }, index) => (
                <li key={name} style={order(index)} className="flex flex-wrap items-center gap-x-4 gap-y-1 border-t py-3">
                  <span aria-hidden="true" className={cx(styles.place, "grid size-10 shrink-0 place-items-center rounded-md text-ui font-semibold", index ? "bg-dark text-white" : "bg-accent text-ink")}>
                    {index + 1}
                  </span>
                  <span className="min-w-24 flex-1 leading-snug">
                    <span className="block font-medium">{name}</span>
                    <span className={cx("block text-xs", low ? "text-danger-ink" : "text-muted")}>
                      {stock === undefined ? "Stok bilinmiyor" : `Stok: ${stock} adet`}{low && " · azaldı"}
                    </span>
                  </span>
                  <span className="ml-auto flex items-center justify-end gap-3">
                    <span className="text-ui text-body">{sold} adet</span>
                    <span className="min-w-18 text-right font-semibold">{money(amount)}</span>
                  </span>
                </li>
              ))}
            </ol>
          </div>
        )}
        {after && (
          <>
            <p className="mt-3">{after}</p>
            <ButtonLink href={panelRoutes.summary} size="sm" variant="secondary" className="mt-3">Raporu aç</ButtonLink>
          </>
        )}
        {byModel && <p className="mt-2 text-xs text-muted">Yapay zekâ yazdı, sayıları kontrol et.</p>}
      </div>
    </div>
  );
}
