import type { ReactNode } from "react";
import { AlertIcon, ClockIcon, InfoIcon, MailIcon } from "@/components/marketing/icons";
import type { AuthError } from "@/lib/auth";
import { authMessages } from "@/lib/authRules";
import { cx } from "@/lib/cx";
import styles from "./AuthNotice.module.css";
import type { Notice } from "./useAuthForm";

type Look = { icon: ReactNode; colors: string };

const looks: Record<AuthError["code"], Look> = {
  not_connected: {
    icon: <InfoIcon />,
    colors: "bg-info text-info-ink",
  },
  invalid_credentials: {
    icon: <AlertIcon />,
    colors: "bg-danger text-danger-ink",
  },
  email_not_confirmed: {
    icon: <InfoIcon />,
    colors: "bg-info text-info-ink",
  },
  email_delivery_restricted: {
    icon: <AlertIcon />,
    colors: "bg-warning text-warning-ink",
  },
  email_rate_limited: {
    icon: <ClockIcon />,
    colors: "bg-warning text-warning-ink",
  },
  session_expired: {
    icon: <ClockIcon />,
    colors: "bg-warning text-warning-ink",
  },
  network_error: {
    icon: <AlertIcon />,
    colors: "bg-warning text-warning-ink",
  },
  rate_limited: {
    icon: <ClockIcon />,
    colors: "bg-warning text-warning-ink",
  },
  server_error: {
    icon: <AlertIcon />,
    colors: "bg-danger text-danger-ink",
  },
  validation_error: {
    icon: <AlertIcon />,
    colors: "bg-danger text-danger-ink",
  },
};

/**
 * Result of a request, inside the form. The status region is always there,
 * because screen readers only announce changes in a region they know.
 */
export function AuthNotice({ notice: { key, error, success } }: { notice: Notice }) {
  const look: (Look & { message: string }) | undefined = error
    ? { message: authMessages[error.code], ...looks[error.code] }
    : success
      ? { message: success, icon: <MailIcon />, colors: "bg-success text-success-ink" }
      : undefined;

  return (
    <div role="status">
      {look && (
        <p
          key={key}
          ref={bringIntoView}
          className={cx(
            styles.notice,
            "mt-4 flex animate-fade-up gap-3 rounded-md p-4 text-ui [--enter-delay:0ms] [&_svg]:mt-px [&_svg]:size-4.5",
            look.colors,
          )}
        >
          {look.icon}
          <span className="min-w-0">{look.message}</span>
        </p>
      )}
    </div>
  );
}

/** Scrolls only as far as needed, not at all when the notice is in view. */
function bringIntoView(notice: HTMLElement | null) {
  notice?.scrollIntoView({ block: "nearest" });
}
