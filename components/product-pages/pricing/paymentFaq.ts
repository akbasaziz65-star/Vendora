import type { FAQItem } from "../shared/FAQAccordion";
import { featureValue, formatLimit } from "./pricingData";

const freeListings = formatLimit(Number(featureValue("free", "listings")));
const freeStores = formatLimit(Number(featureValue("free", "stores")));

/** Payment, renewal and cancellation terms are not decided. Do not guess. */
export const paymentFaq: readonly FAQItem[] = [
  {
    id: "free-plan",
    question: "Ücretsiz paket gerçekten ücretsiz mi?",
    answer: `Evet, bu pakette kart bilgisi istenmez. Ayda ${freeListings} ilan, haftalık satış özeti ve ${freeStores} mağaza içerir.`,
  },
  {
    id: "limits",
    question: "Limitim dolarsa ne olur?",
    answer:
      "Aylık hakkın dolunca ajan yeni taslak hazırlamayı durdurur ve sana haber verir. Ay içinde paket yükseltmenin nasıl işleyeceği henüz kesinleşmedi.",
  },
  {
    id: "prices",
    question: "Fiyatlar neye göre belirleniyor?",
    answer:
      "Paketler; ajanın hazırladığı aylık ilan ve cevap sayısına, bağlayabildiğin mağaza sayısına göre ayrılır. Ücretli paketlerin fiyatları ve yıllık indirim henüz kesinleşmedi. Belli olduğunda bu sayfada göreceksin.",
  },
  {
    id: "cancel",
    question: "İstediğim zaman bırakabilir miyim?",
    answer:
      "Ücretli paketlerin iptal ve iade koşulları henüz kesinleşmedi. Bu paketler satışa açılmadan önce koşulları burada açıkça yazacağız.",
  },
];
