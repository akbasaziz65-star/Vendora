"use client";

import Link from "next/link";
import { useState } from "react";
import { ButtonLink } from "@/components/ui/Button";
import { ArrowPair } from "@/components/marketing/ArrowPair";
import type { Listing, ListingStatus } from "@/lib/panel/types";
import { ChoiceBar } from "../ChoiceBar";
import { marketplaceNames } from "../names";
import { panelRoutes } from "../navigation";
import { EmptyState } from "../Notes";
import { usePanel } from "../PanelState";
import { ProgressBar } from "../ProgressBar";
import { StatusBadge } from "../StatusBadge";
import { useGlide } from "../useGlide";
import { ListingPicture } from "./ListingPicture";
import { PhotoDrop } from "./PhotoDrop";
import { priceText } from "@/lib/panel/format";

const looks = {
  live: { tone: "success", label: "Yayında" },
  approved: { tone: "info", label: "Onaylandı" },
  waiting: { tone: "warning", label: "Onay bekliyor" },
  draft: { tone: "neutral", label: "Taslak" },
} as const satisfies Record<ListingStatus, { tone: string; label: string }>;

export function ListingsView({ listings, used, limit }: { listings: readonly Listing[]; used: number; limit: number }) {
  const { drafts, approved } = usePanel();
  const [filter, setFilter] = useState<ListingStatus | "all">("all");

  // A text on its way to the marketplace shows here as it stands in the queue.
  const drafted = [...drafts, ...approved].filter((draft) => draft.type === "listing" && !draft.sent);
  const all = listings.map((listing): Listing & { draftId?: string } => {
    const draft = drafted.find((other) => other.type === "listing" && other.productId === listing.id);
    if (draft?.type !== "listing") return listing;
    const status = draft.decision === "approved" ? "approved" : "waiting";
    return { ...listing, title: draft.title, price: draft.price, status, draftId: draft.id };
  });
  const rows = all.filter(({ status }) => filter === "all" || status === filter);
  const list = useGlide<HTMLUListElement>(rows.map(({ id }) => id));
  const count = (status: ListingStatus) => all.filter((listing) => listing.status === status).length;
  const statuses = (["live", "approved", "waiting", "draft"] as const).filter((status) => status !== "approved" || count(status) || filter === status);

  return (
    <>
      <div className="grid gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <PhotoDrop />
        <section aria-labelledby="ilan-hakki" className="flex flex-col justify-between gap-3 rounded-xl bg-dark p-5 text-white md:p-6">
          <div className="flex items-start justify-between gap-3">
            <h2 id="ilan-hakki" className="text-ui text-on-dark-muted">Bu ayki ilan hakkın</h2>
            <Link href={panelRoutes.plan} className="-my-3 flex min-h-11 items-center rounded-sm text-xs text-accent underline underline-offset-3">
              Paketi gör
            </Link>
          </div>
          <p className="text-figure">
            {used} <span className="text-base font-normal text-on-dark-muted">/ {limit}</span>
          </p>
          <ProgressBar used={used} limit={limit} tone="onDark" />
        </section>
      </div>
      <div className="mt-5 flex flex-wrap items-center justify-between gap-x-5 gap-y-2">
        <ChoiceBar
          label="İlan durumu"
          value={filter}
          onChange={setFilter}
          choices={[
            { value: "all", label: "Tümü", count: all.length },
            ...statuses.map((status) => ({ value: status, label: looks[status].label, count: count(status) })),
          ]}
        />
        <p role="status" className="text-ui text-muted">{rows.length} ilan gösteriliyor</p>
      </div>
      <ul ref={list} aria-label="İlanlar" className="mt-5 grid grid-cols-[repeat(auto-fill,minmax(min(100%,14rem),1fr))] gap-4">
        {rows.map((listing) => {
          const { tone, label } = looks[listing.status];
          return (
            <li key={listing.id} data-row={listing.id} className="group/listing flex flex-col overflow-clip rounded-lg bg-card">
              <ListingPicture listing={listing} />
              <div className="flex flex-1 flex-col p-4">
                <h2 className="text-sm leading-snug font-medium">{listing.title}</h2>
                <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                  <p className="font-semibold">{listing.price ? priceText(listing.price) : "[FİYAT]"}</p>
                  <StatusBadge tone={tone}>{label}</StatusBadge>
                </div>
                <ul aria-label="Pazaryerleri" className="mt-3 flex flex-wrap gap-2">
                  {(listing.marketplaces.length ? listing.marketplaces.map((name) => marketplaceNames[name]) : ["Pazaryeri seçilmedi"]).map((name) => (
                    <li key={name} className="rounded-full bg-fill px-3 py-1 text-2xs">{name}</li>
                  ))}
                </ul>
                {listing.status === "waiting" && (
                  <div className="mt-auto pt-3">
                    <ButtonLink
                      href={`${panelRoutes.queue}?taslak=${listing.draftId}`}
                      size="sm"
                      fullWidth
                      data-arrows=""
                      trailingIcon={<ArrowPair />}
                    >
                      Onaya git
                    </ButtonLink>
                  </div>
                )}
              </div>
            </li>
          );
        })}
      </ul>
      {!rows.length && (
        <EmptyState title={all.length ? "Bu durumda ilan yok" : "Henüz ilan yok"}>
          {all.length ? "Başka bir durum seç ya da yeni bir ürün fotoğrafı ekle." : "Eklediğin ilk ürün fotoğrafı burada taslak olarak görünür."}
        </EmptyState>
      )}
    </>
  );
}
