"use client";

import { Fragment, type ReactNode } from "react";
import { cx } from "@/lib/cx";
import styles from "./WaveText.module.css";
import { attachLetterWave } from "./letterWave";
import { order } from "./service-previews/order";

/**
 * A line of a heading whose letters rise under the pointer. Words stay whole,
 * so the line still wraps on a narrow screen, and each of them carries `--i`
 * for an entrance. Screen readers get the plain text.
 */
export function WaveText({
  as: Tag = "span",
  text,
  className,
  children,
}: {
  as?: "span" | "em";
  text: string;
  className?: string;
  children?: ReactNode;
}) {
  return (
    <Tag ref={attachLetterWave} className={cx(styles.line, className)}>
      <span className="sr-only">{text}</span>
      <bdi aria-hidden="true">
        {text.split(" ").map((word, i) => (
          <Fragment key={i}>
            {i > 0 && " "}
            <span data-word="" className={styles.word} style={order(i)}>
              <span>
                {Array.from(word, (letter, j) => (
                  <span key={j} data-letter="">{letter}</span>
                ))}
              </span>
            </span>
          </Fragment>
        ))}
      </bdi>
      {children}
    </Tag>
  );
}
