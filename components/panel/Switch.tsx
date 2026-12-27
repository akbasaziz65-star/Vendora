import { useId } from "react";
import type { ReactNode } from "react";
import { cx } from "@/lib/cx";
import styles from "./Switch.module.css";

/** A row with a name, an optional explanation and an on/off switch. */
export function SwitchRow({
  label,
  help,
  checked,
  onChange,
}: {
  label: ReactNode;
  help?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  const id = useId();
  return (
    <div className="flex items-center justify-between gap-4 border-t py-3">
      <div className="min-w-0">
        <p id={id} className="text-ui font-medium">{label}</p>
        {help && <p id={`${id}-help`} className="text-xs text-muted">{help}</p>}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-labelledby={id}
        aria-describedby={help ? `${id}-help` : undefined}
        onClick={() => onChange(!checked)}
        className="grid h-11 w-12 shrink-0 place-items-center rounded-md"
      >
        <span className={cx(styles.track, "flex h-7 w-12 items-center rounded-full border border-decor bg-decor p-0.5")}>
          <span className={styles.knob} />
        </span>
      </button>
    </div>
  );
}
