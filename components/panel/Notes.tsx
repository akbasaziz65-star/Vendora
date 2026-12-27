import type { ReactNode, Ref } from "react";
import { AlertIcon, CheckIcon, InfoIcon } from "@/components/marketing/icons";
import { cx } from "@/lib/cx";
import { EmptyScene, type EmptySceneName } from "./empty/EmptyScene";
import { BulbIcon } from "./icons";
import { holdPlace, makeRoom } from "./makeRoom";
import styles from "./Notes.module.css";

const looks = {
  warning: { colors: "bg-warning text-warning-ink", icon: AlertIcon },
  info: { colors: "bg-info text-info-ink", icon: InfoIcon },
  advice: { colors: "bg-accent-soft text-info-ink", icon: BulbIcon },
  done: { colors: "bg-success text-success-ink", icon: CheckIcon },
};

/** A remark in a colored field. The icon says the kind as well. */
export function Note({ look, ref, className, children }: {
  look: keyof typeof looks;
  ref?: Ref<HTMLDivElement>;
  className?: string;
  children: ReactNode;
}) {
  const { colors, icon: Icon } = looks[look];
  return (
    <div ref={ref} data-done={look === "done" || undefined} className={cx("flex items-start gap-3 rounded-md px-4 py-3 text-ui", colors, className)}>
      <Icon className="mt-0.5 size-4.5" />
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}

/** The result of an action, with a way back. Always in the page, so it is read out. */
export function Outcome({ text, failed, onUndo, className }: {
  text?: string;
  /** Nothing was done, and the text says why. */
  failed?: boolean;
  onUndo?: () => void;
  className?: string;
}) {
  return (
    <div ref={holdPlace} role="status" className={cx(text && className)}>
      {text && (
        <Note key={text} ref={makeRoom} look={failed ? "warning" : "done"} className={cx(styles.outcome, "items-center!")}>
          <div className="flex flex-wrap items-center justify-between gap-x-4">
            <p>{text}</p>
            {onUndo && (
              <button type="button" onClick={onUndo} className="min-h-11 rounded-sm font-medium underline underline-offset-3">
                Geri al
              </button>
            )}
          </div>
        </Note>
      )}
    </div>
  );
}

/** What stands in the place of a list without rows. The drawing says what kind of row. */
export function EmptyState({ title, scene, children }: { title: string; scene: EmptySceneName; children: ReactNode }) {
  return (
    <div className={cx(styles.empty, "rounded-lg border border-dashed border-decor px-6 py-8 text-center")}>
      <EmptyScene name={scene} className="mb-4" />
      <p className="text-title">{title}</p>
      <p className="mx-auto mt-2 max-w-100 text-sm text-body">{children}</p>
    </div>
  );
}
