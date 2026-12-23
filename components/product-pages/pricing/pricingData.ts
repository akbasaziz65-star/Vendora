/**
 * The only source of plan data. The cards, the comparison table and the
 * payment questions all read it, so a limit is changed in one place.
 *
 * Prices in square brackets are placeholders until they are decided. Replace
 * them here; never fill in an estimate.
 */

export type PlanId = "free" | "starter" | "pro";
export type BillingPeriod = "monthly" | "yearly";

/** A number is a limit. `soon` is planned and not available yet. */
export type FeatureValue = number | boolean | "soon" | "email" | "priority";

type Feature = {
  id: string;
  /** Row name in the comparison table. */
  label: string;
  values: Record<PlanId, FeatureValue>;
};

export const features = [
  {
    id: "listings",
    label: "Fotoğraftan ilan (aylık)",
    values: { free: 10, starter: 100, pro: 500 },
  },
  {
    id: "answers",
    label: "Müşteri sorusu cevabı (aylık)",
    values: { free: false, starter: 300, pro: 1500 },
  },
  {
    id: "alerts",
    label: "Akıllı stok ve fiyat uyarıları",
    values: { free: false, starter: true, pro: true },
  },
  {
    id: "summary",
    label: "Haftalık satış özeti",
    values: { free: true, starter: true, pro: true },
  },
  {
    id: "stores",
    label: "Bağlanabilen mağaza",
    values: { free: 1, starter: 2, pro: 5 },
  },
  {
    id: "stock-sync",
    label: "Çoklu pazaryeri stok eşitleme",
    values: { free: false, starter: false, pro: "soon" },
  },
  {
    id: "support",
    label: "Destek",
    values: { free: "email", starter: "email", pro: "priority" },
  },
] as const satisfies readonly Feature[];

export type FeatureId = (typeof features)[number]["id"];

/** One feature, or a short name for several that the plan has in full. */
type Highlight = FeatureId | { text: string; covers: readonly FeatureId[] };

export type Plan = {
  id: PlanId;
  name: string;
  audience: string;
  prices: Record<BillingPeriod, { amount: string; unit: string }>;
  action: string;
  /** The dark card in the middle. */
  featured?: boolean;
  /** Lines of the card, in order. Their wording comes from the values. */
  highlights: readonly Highlight[];
};

const free = { amount: "₺0", unit: "her zaman" };
const paid: Plan["prices"] = {
  monthly: { amount: "[FİYAT]", unit: "/ ay" },
  yearly: { amount: "[YILLIK FİYAT]", unit: "/ yıl" },
};

/** Shown next to "Yıllık". */
export const yearlyDiscount = "[İNDİRİM]";

export const plans: readonly Plan[] = [
  {
    id: "free",
    name: "Ücretsiz",
    audience: "Vendora’yı denemek isteyenler için",
    prices: { monthly: free, yearly: free },
    action: "Ücretsiz başla",
    highlights: ["listings", "summary", "stores", "answers", "alerts"],
  },
  {
    id: "starter",
    name: "Başlangıç",
    audience: "Tek başına satış yapanlar için",
    prices: paid,
    action: "Başlangıç ile başla",
    featured: true,
    highlights: ["listings", "answers", "alerts", "summary", "stores"],
  },
  {
    id: "pro",
    name: "Pro",
    audience: "2-3 kişilik ekipler için",
    prices: paid,
    action: "Pro ile başla",
    highlights: [
      "listings",
      "answers",
      {
        text: "Tüm yapay zekâ özellikleri",
        covers: ["listings", "answers", "alerts", "summary"],
      },
      "stores",
      "support",
    ],
  },
];

const numbers = new Intl.NumberFormat("tr-TR");

/** 1500 becomes 1.500. */
export function formatLimit(value: number) {
  return numbers.format(value);
}

export function featureValue(plan: PlanId, id: FeatureId): FeatureValue {
  const feature = features.find((item) => item.id === id);
  return feature ? feature.values[plan] : false;
}

/** The lines of a plan card. A line that is not included stays listed. */
export function planHighlights(plan: Plan) {
  return plan.highlights.map((highlight) => {
    if (typeof highlight !== "string") {
      return {
        text: highlight.text,
        included: highlight.covers.every((id) =>
          Boolean(featureValue(plan.id, id)),
        ),
      };
    }
    const value = featureValue(plan.id, highlight);
    return {
      text: highlightText(highlight, value),
      included: value !== false && value !== "soon",
    };
  });
}

function highlightText(id: FeatureId, value: FeatureValue): string {
  const limit = typeof value === "number" ? formatLimit(value) : null;

  switch (id) {
    case "listings":
      return limit ? `Ayda ${limit} ilan` : "Fotoğraftan ilan";
    case "answers":
      return limit ? `Ayda ${limit} soru cevabı` : "Müşteri sorusu asistanı";
    case "alerts":
      return "Akıllı stok ve fiyat uyarıları";
    case "summary":
      return "Haftalık satış özeti";
    case "stores":
      return limit ? `${limit} mağaza` : "Mağaza bağlama";
    case "stock-sync":
      return "Çoklu pazaryeri stok eşitleme";
    case "support":
      return value === "priority" ? "Öncelikli destek" : "E-posta desteği";
  }
}
