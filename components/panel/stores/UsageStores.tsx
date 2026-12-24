"use client";

import { usePanel } from "../PanelState";
import { UsageRow } from "../UsageRow";

/** Follows what is connected on the stores page. */
export function UsageStores({ limit }: { limit: number }) {
  const { stores } = usePanel();
  return <UsageRow name="Bağlı mağaza" used={stores.filter(({ connected }) => connected).length} limit={limit} unit="mağaza" />;
}
