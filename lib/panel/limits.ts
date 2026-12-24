import { featureValue, plans, type FeatureId, type PlanId } from "@/components/product-pages/pricing/pricingData";

export const planOf = (id: PlanId) => plans.find((plan) => plan.id === id)!;

/** The number the price page shows. 0 when the plan does not include it. */
export function limitOf(plan: PlanId, feature: FeatureId) {
  const value = featureValue(plan, feature);
  return typeof value === "number" ? value : 0;
}
