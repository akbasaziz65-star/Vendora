import { useId } from "react";
import type { ComponentPropsWithRef } from "react";
import { cx } from "@/lib/cx";
import styles from "./Checkbox.module.css";
import { FieldError } from "./Input";

export type CheckboxProps = Omit<ComponentPropsWithRef<"input">, "type"> & {
  label: string;
  helperText?: string;
  /** Marks the box invalid. Say what to do. */
  error?: string;
  /** Applied to the whole field, not to the input element. */
  className?: string;
};

/** Native checkbox. The label belongs to its area, which is 44px high. */
export function Checkbox({
  label,
  helperText,
  error,
  className,
  id: idProp,
  "aria-describedby": describedBy,
  ...props
}: CheckboxProps) {
  const generatedId = useId();
  const id = idProp ?? generatedId;
  const errorId = `${id}-error`;
  const helperId = `${id}-helper`;

  return (
    <div className={className}>
      <label className="flex items-start gap-3 py-2.5 text-ui text-body">
        <span className={cx(styles.box, "grid size-6 shrink-0 *:col-start-1 *:row-start-1")}>
          <input
            {...props}
            id={id}
            type="checkbox"
            aria-invalid={error ? true : props["aria-invalid"]}
            aria-describedby={
              cx(error && errorId, helperText && helperId, describedBy) ||
              undefined
            }
            className="peer size-6 appearance-none rounded-sm border border-decor bg-card checked:border-ink checked:bg-ink enabled:hover:border-ink disabled:opacity-50 aria-invalid:border-danger-ink"
          />
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={cx(styles.mark, "pointer-events-none size-4 scale-75 place-self-center text-white opacity-0 transition-motion peer-checked:scale-100 peer-checked:opacity-100")}
          >
            <path d="m5 12 5 5L20 7" />
          </svg>
        </span>
        <span className="mt-0.5 min-w-0">{label}</span>
      </label>

      {(error || helperText) && (
        <div className="-mt-2 pl-9">
          {error && <FieldError id={errorId}>{error}</FieldError>}
          {helperText && (
            <p id={helperId} className="mt-2 text-xs text-muted">
              {helperText}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
