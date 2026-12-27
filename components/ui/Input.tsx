import { useId } from "react";
import type { ComponentPropsWithRef, ReactNode } from "react";
import { cx } from "@/lib/cx";
import styles from "./Input.module.css";

export type InputProps = Omit<ComponentPropsWithRef<"input">, "type"> & {
  label: string;
  /** For a password with a show/hide button use PasswordInput. */
  type?: "text" | "email" | "password" | "search";
  helperText?: string;
  /** Marks the field invalid. Say what is wrong and how to fix it. */
  error?: string;
  /** Decorative icon at the start of the field. */
  leadingIcon?: ReactNode;
  /** A 44px control at the end of the field, such as an icon button. */
  trailingAction?: ReactNode;
  /** Shown on the label row, for example a "Şifremi unuttum" link. */
  labelAction?: ReactNode;
  /** Applied to the whole field, not to the input element. */
  className?: string;
};

export function Input({
  label,
  type = "text",
  helperText,
  error,
  leadingIcon,
  trailingAction,
  labelAction,
  className,
  id: idProp,
  required,
  readOnly,
  "aria-describedby": describedBy,
  ...props
}: InputProps) {
  const generatedId = useId();
  const id = idProp ?? generatedId;
  const errorId = `${id}-error`;
  const helperId = `${id}-helper`;

  return (
    <div className={className}>
      <div className="mb-2 flex flex-wrap items-baseline justify-between gap-x-4">
        <label htmlFor={id} className="text-ui font-medium text-ink">
          {label}
          {required && (
            <span aria-hidden="true" className="text-danger-ink">
              {" *"}
            </span>
          )}
        </label>
        {labelAction}
      </div>

      <div className="group/field relative">
        <input
          {...props}
          id={id}
          type={type}
          required={required}
          readOnly={readOnly}
          aria-invalid={error ? true : props["aria-invalid"]}
          aria-describedby={
            cx(error && errorId, helperText && helperId, describedBy) ||
            undefined
          }
          className={cx(
            "h-12.5 w-full rounded-md border px-4 text-base text-ink pointer-fine:text-md",
            // The important flag keeps the error border while focused.
            "aria-invalid:border-danger-ink!",
            "disabled:border-line disabled:bg-fill disabled:text-muted disabled:opacity-100",
            "[&::-webkit-search-cancel-button]:appearance-none",
            readOnly ? "bg-ground" : "bg-card enabled:hover:border-decor",
            leadingIcon ? "pl-11" : null,
            trailingAction ? "pr-13" : null,
          )}
        />
        {leadingIcon && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-4 grid place-items-center text-ink opacity-60 transition-motion group-focus-within/field:opacity-100 [&_svg]:size-4"
          >
            {leadingIcon}
          </span>
        )}
        {trailingAction && (
          <span className="absolute inset-y-0 right-1 grid place-items-center">
            {trailingAction}
          </span>
        )}
      </div>

      {error && <FieldError id={errorId}>{error}</FieldError>}
      {helperText && (
        <p id={helperId} className="mt-2 text-xs text-muted">
          {helperText}
        </p>
      )}
    </div>
  );
}

/** Error line under a field: an icon and what to do. */
export function FieldError({ id, children }: { id: string; children: string }) {
  return (
    <p
      id={id}
      // An error never waits for the entrance delay of the form around it.
      className="mt-2 flex animate-fade-up gap-2 text-xs text-danger-ink [--enter-delay:0ms]"
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        className={cx(styles.error, "mt-px size-4")}
      >
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7.5v5.5M12 16.5v.01" />
      </svg>
      <span className="min-w-0">{children}</span>
    </p>
  );
}
