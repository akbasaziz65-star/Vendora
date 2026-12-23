import type { ComponentType } from "react";
import {
  BarsIcon,
  CameraIcon,
  ChatIcon,
} from "@/components/marketing/icons";
import type { IconProps } from "@/components/marketing/icons";
import type { IconBoxTone } from "../shared/IconBox";
import { BellIcon, SyncIcon } from "../shared/icons";

export type ServiceDetails = {
  icon: ComponentType<IconProps>;
  tone: IconBoxTone;
  /** Small move of the icon, see Services.module.css. */
  motion: "focus" | "nudge" | "ring" | "grow" | "turn";
  steps: readonly string[];
  comparison: readonly { classic: string; vendora: string }[];
};

/**
 * What /hizmetler adds to components/marketing/servicesData.ts, by service id.
 * Names, states and summaries stay there. Compare ways of working only: no
 * figures, no time savings and no claims about a named product. A `soon`
 * service is worded as a goal.
 */
export const serviceDetails: Partial<Record<string, ServiceDetails>> = {
  "product-listing": {
    icon: CameraIcon,
    tone: "accent",
    motion: "focus",
    steps: [
      "Ürünün fotoğrafını yüklersin.",
      "Ajan ürünü tanır, başlığı ve açıklamayı yazar, kategori ve anahtar kelime önerir.",
      "Taslağı kontrol eder, istediğin yeri değiştirir ve onaylarsın.",
    ],
    comparison: [
      {
        classic: "İlanı sen yazarsın, araç yalnızca taşır.",
        vendora: "İlanı ajan yazar, sen onaylarsın.",
      },
      {
        classic: "Her ürüne boş bir formla başlarsın.",
        vendora: "Düzenlemeye hazır bir taslakla başlarsın.",
      },
      {
        classic: "Anahtar kelimeleri tahminle seçersin.",
        vendora: "Kategori ve anahtar kelime önerisi hazır gelir.",
      },
    ],
  },
  "customer-questions": {
    icon: ChatIcon,
    tone: "dark",
    motion: "nudge",
    steps: [
      "Müşterinin sorusu Vendora’ya gelir.",
      "Ajan mağaza bilgilerine bakar ve senin tonunda bir cevap taslağı yazar.",
      "Taslağı okur, gerekirse düzeltir ve onaylarsın. Ajan emin olmadığını sana sorar.",
    ],
    comparison: [
      {
        classic: "Her cevabı baştan yazarsın.",
        vendora: "Cevap taslağı hazır gelir, sen düzenlersin.",
      },
      {
        classic: "Hazır kalıplar her soruya aynı cevabı verir.",
        vendora: "Taslak, sorulan ürüne göre yazılır.",
      },
      {
        classic: "Gereken bilgiyi başka ekranlarda ararsın.",
        vendora: "Ajan cevap için mağaza bilgilerine kendisi bakar.",
      },
    ],
  },
  "stock-price-alerts": {
    icon: BellIcon,
    tone: "success",
    motion: "ring",
    steps: [
      "Ajan stoğunu ve fiyatlarını takip eder.",
      "Bitmek üzere olan ürünü ve benzerlerinden pahalı kalan fiyatı öne çıkarır.",
      "Ne yapabileceğini yazar. Stoğu ya da fiyatı değiştirme kararı senindir.",
    ],
    comparison: [
      {
        classic: "Stok listesini satır satır kontrol edersin.",
        vendora: "Önce bakman gereken ürünler öne çıkar.",
      },
      {
        classic: "Uyarı sana yalnızca bir sayı gösterir.",
        vendora: "Uyarı, sorunu düz bir cümleyle anlatır.",
      },
      {
        classic: "Ne yapacağını kendin araştırırsın.",
        vendora: "Öneri uyarının yanında gelir, seçim senin.",
      },
    ],
  },
  "weekly-summary": {
    icon: BarsIcon,
    tone: "warning",
    motion: "grow",
    steps: [
      "Hafta boyunca satışların bir araya gelir.",
      "Ajan her pazartesi öne çıkanları 5 maddede, düz cümlelerle yazar.",
      "Önerileri okur, hangisini uygulayacağını seçersin.",
    ],
    comparison: [
      {
        classic: "Tabloları ve grafikleri sen yorumlarsın.",
        vendora: "Haftanı düz cümlelerle okursun.",
      },
      {
        classic: "Satmayan ürünü raporun içinde ararsın.",
        vendora: "Neyin sattığı, neyin satmadığı açıkça yazar.",
      },
      {
        classic: "Rapor, sayıların bittiği yerde biter.",
        vendora: "Özet, neyi değiştirebileceğini de önerir.",
      },
    ],
  },
  "stock-sync": {
    icon: SyncIcon,
    tone: "neutral",
    motion: "turn",
    steps: [
      "Pazaryerlerindeki stoğunu tek yerde görmeni hedefliyoruz.",
      "Bir pazaryerinde satış olduğunda diğerlerindeki stoğun da güncellenmesini planlıyoruz.",
      "Eşitlemenin kontrolünü sana bırakacak biçimde tasarlıyoruz.",
    ],
    comparison: [
      {
        classic: "Stoğu her pazaryerinde ayrı güncellersin.",
        vendora: "Hedef: stoğu birlikte yönetmen.",
      },
      {
        classic: "Satıştan sonra diğer mağazaları elle düzeltirsin.",
        vendora: "Hedef: diğer stokların da güncellenmesi.",
      },
      {
        classic: "Tükenen ürün başka bir yerde satışta kalabilir.",
        vendora: "Hedef: tükenen ürünün satışta kalmaması.",
      },
    ],
  },
};
