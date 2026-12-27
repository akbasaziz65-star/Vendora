"use client";

import { useId, useState } from "react";
import { Input, type InputProps } from "./Input";
import styles from "./Input.module.css";

export type PasswordInputProps = Omit<InputProps, "type" | "trailingAction">;

/** Password field with a show/hide button. The value is never stored. */
export function PasswordInput({
  id: idProp,
  disabled,
  ...props
}: PasswordInputProps) {
  const generatedId = useId();
  const id = idProp ?? generatedId;
  const [visible, setVisible] = useState(false);

  return (
    <Input
      autoCapitalize="none"
      autoCorrect="off"
      // A visible password is plain text: keep it away from spell checkers.
      spellCheck={false}
      {...props}
      id={id}
      disabled={disabled}
      type={visible ? "text" : "password"}
      trailingAction={
        <button
          type="button"
          disabled={disabled}
          aria-controls={id}
          aria-label={visible ? "Şifreyi gizle" : "Şifreyi göster"}
          onClick={() => setVisible(!visible)}
          className="press grid size-11 place-items-center rounded-md text-ink disabled:text-muted"
        >
          {/* One eye: the stroke through it is drawn and taken back. */}
          <svg {...icon} data-visible={visible || undefined} className="size-5">
            <path d={eye} />
            <circle cx="12" cy="12" r="3" className={styles.pupil} />
            <path d="M4 4l16 16" pathLength={1} className={styles.stroke} />
          </svg>
        </button>
      }
    />
  );
}

const eye = "M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z";
const icon = {
  "aria-hidden": true,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const;
