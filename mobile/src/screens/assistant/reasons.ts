import type { ChatRefusal } from "@/lib/panel/types";

const known = "Siparişlerini, satışlarını, stoğunu, kargoyu, uyarılarını ve paket hakkını hemen yanıtlayabilir, kampanya önerebilirim.";

/** Why a question got no answer. It is not stored then. The words of components/panel/assistant/AssistantView.tsx. */
export const chatReasons: Record<ChatRefusal | "offline", string> = {
  offline: "Bağlantı koptu. Eski sohbetlerine bak, yanıt yoksa yeniden sor.",
  not_connected: `Serbest sorular için yapay zekâ henüz bağlı değil. ${known}`,
  busy: `Yapay zekâ hizmeti şu an yoğun, bu soruya yanıt yazamadım. ${known}`,
  running: "Başka bir sorun hâlâ yanıtlanıyor. Biraz sonra yeniden dene.",
  minute: "Çok hızlı gidiyoruz. Bir dakika sonra yeniden dene.",
  day: `Bugünkü serbest soru hakkın doldu, yarın yenilenir. ${known}`,
  site_day: `Yapay zekâ bugün daha fazla soru yanıtlayamıyor, yarın yeniden dene. ${known}`,
  full: "Bu sohbet doldu. Yeni sohbet açıp sorabilirsin.",
  chats: "En fazla 50 sohbet saklanıyor. Eski bir sohbeti silip yeniden dene.",
  missing: "Bu sohbet bulunamadı. Yeni sohbet açıp tekrar sor.",
  failed: "Yanıt yazılamadı. Yeniden deneyebilirsin.",
};
