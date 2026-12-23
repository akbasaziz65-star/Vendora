import type { ReactNode } from "react";
import { AlertIcon, ClockIcon, InfoIcon } from "@/components/marketing/icons";
import type { AuthError } from "@/lib/auth";
import { cx } from "@/lib/cx";
import type { Notice } from "./useAuthForm";

type Look = { message: string; icon: ReactNode; colors: string };

const looks: Record<AuthError["code"], Look> = {
  not_connected: {
    message: "Hesap hizmeti henüz bağlı değil. Bilgilerin gönderilmedi.",
    icon: <InfoIcon />,
    colors: "bg-info text-info-ink",
  },
  network_error: {
    message: "Bağlantı kurulamadı. İnternetini kontrol edip yeniden dene.",
    icon: <AlertIcon />,
    colors: "bg-warning text-warning-ink",
  },
  rate_limited: {
    message: "Çok fazla deneme yapıldı. Biraz bekleyip yeniden dene.",
    icon: <ClockIcon />,
    colors: "bg-warning text-warning-ink",
  },
  server_error: {
    message: "İşlem şu anda tamamlanamadı. Biraz sonra yeniden dene.",
    icon: <AlertIcon />,
    colors: "bg-danger text-danger-ink",
  },
  // Only when the service names no field; otherwise the fields say it.
  validation_error: {
    message: "Bilgiler kabul edilmedi. Alanları kontrol edip yeniden dene.",
    icon: <AlertIcon />,
    colors: "bg-danger text-danger-ink",
  },
};

/**
 * Result of a request, inside the form. The status region is always there,
 * because screen readers only announce changes in a region they know.
 */
export function AuthNotice({ notice: { key, error } }: { notice: Notice }) {
  const look = error && looks[error.code];

  return (
    <div role="status">
      {look && (
        <p
          key={key}
          ref={bringIntoView}
          className={cx(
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
