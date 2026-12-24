import { cx } from "@/lib/cx";
import { Avatar } from "../Avatar";
import { LookBox } from "./LookBox";
import styles from "./Welcome.module.css";

/** Avatar and greeting. The words rise from behind a line, the name last. */
export function Welcome({ fullName, firstName }: { fullName: string; firstName: string }) {
  return (
    <div className="flex items-center gap-4 xl:w-74">
      <LookBox className={styles.avatar}>
        <span className={styles.face}>
          <Avatar name={fullName} className="size-12 text-sm" />
        </span>
      </LookBox>
      <div className="min-w-0">
        <h1 className="text-title leading-snug font-semibold">
          <span className={styles.mask}>
            <span className={styles.word}>{firstName ? "Merhaba," : "Merhaba!"}</span>
          </span>
          {firstName && (
            <>
              {" "}
              <span className={styles.mask}>
                <span className={cx(styles.word, styles.name)}>{firstName}!</span>
              </span>
            </>
          )}
        </h1>
        <p className="animate-fade-up text-ui leading-snug text-muted [--enter-delay:130ms]">
          Bugün mağazanda neler oluyor, bir bak
        </p>
      </div>
    </div>
  );
}
