import type { ReactNode } from "react";
import { AlertIcon, ClockIcon, InfoIcon, MailIcon } from "@/components/marketing/icons";
import type { AuthError } from "@/lib/auth";
import { cx } from "@/lib/cx";
import styles from "./AuthNotice.module.css";
import type { Notice } from "./useAuthForm";

type Look = { message: string; icon: ReactNode; colors: string };

const looks: Record<AuthError["code"], Look> = {
  not_connected: {
    message: "Hesap hizmeti henüz bağlı değil. Bilgilerin gönderilmedi.",
    icon: <InfoIcon />,
    colors: "bg-info text-info-ink",
  },
  // Never says which of the two is wrong, nor whether the account exists.
  invalid_credentials: {
    message: "E-posta veya şifre yanlış. Kontrol edip yeniden dene.",
    icon: <AlertIcon />,
    colors: "bg-danger text-danger-ink",
  },
  email_not_confirmed: {
    message:
      "E-posta adresin henüz doğrulanmadı. Gelen kutunu ve spam klasörünü kontrol et veya yeni bir bağlantı iste.",
    icon: <InfoIcon />,
    colors: "bg-info text-info-ink",
  },
  email_delivery_restricted: {
    message: "E-posta hizmeti bu adrese gönderime izin vermiyor. Site yöneticisinin gönderim ayarlarını kontrol etmesi gerekiyor.",
    icon: <AlertIcon />,
    colors: "bg-warning text-warning-ink",
  },
  email_rate_limited: {
    message: "E-posta gönderim sınırına ulaşıldı. Gelen kutunu ve spam klasörünü kontrol et. E-posta yoksa daha sonra tekrar dene.",
    icon: <ClockIcon />,
    colors: "bg-warning text-warning-ink",
  },
  session_expired: {
    message: "Bağlantının süresi doldu. Giriş sayfasından yeni bir bağlantı iste.",
    icon: <ClockIcon />,
    colors: "bg-warning text-warning-ink",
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
export function AuthNotice({ notice: { key, error, success } }: { notice: Notice }) {
  const look: Look | undefined = error
    ? looks[error.code]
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
