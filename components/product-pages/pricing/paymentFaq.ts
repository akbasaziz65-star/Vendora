import type { FAQItem } from "../shared/FAQAccordion";
import { featureValue, formatLimit, plans } from "./pricingData";
import type { PlanId } from "./pricingData";

const freeListings = formatLimit(Number(featureValue("free", "listings")));
const freeStores = formatLimit(Number(featureValue("free", "stores")));
const monthlyPrice = (id: PlanId) =>
  plans.find((plan) => plan.id === id)!.prices.monthly.amount;

/**
 * Payment is closed, and renewal and cancellation terms are not decided. Do
 * not guess them.
 */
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
    answer: `Paketler; ajanın hazırladığı aylık ilan ve cevap sayısına, bağlayabildiğin mağaza sayısına göre ayrılır. Başlangıç ayda ${monthlyPrice("starter")}, Pro ayda ${monthlyPrice("pro")}. Yıllık fiyat 12 aylık tutardır, indirim içermez. Ödeme henüz açık değil.`,
  },
  {
    id: "cancel",
    question: "İstediğim zaman bırakabilir miyim?",
    answer:
      "Ücretli paketlerin iptal ve iade koşulları henüz kesinleşmedi. Bu paketler satışa açılmadan önce koşulları burada açıkça yazacağız.",
  },
];
