"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Button, ButtonLink } from "@/components/ui/Button";
import { FieldError } from "@/components/ui/Input";
import { SwapLabel } from "@/components/ui/SwapLabel";
import { ArrowPair } from "@/components/marketing/ArrowPair";
import { cx } from "@/lib/cx";
import type { Listing, ListingStatus } from "@/lib/panel/types";
import { ChoiceBar } from "../ChoiceBar";
import { listingLooks, marketplaceNames } from "../names";
import { panelRoutes } from "../navigation";
import { Metric } from "../Metric";
import { EmptyState, Outcome } from "../Notes";
import { usePanel, usePanelWriter } from "../PanelState";
import { ProgressBar } from "../ProgressBar";
import { StatusBadge } from "../StatusBadge";
import { useGlide } from "../useGlide";
import { ListingPicture } from "./ListingPicture";
import pictures from "./Listings.module.css";
import { PhotoDrop } from "./PhotoDrop";
import { priceText } from "@/lib/panel/format";

type ListingsViewProps = {
  listings: readonly Listing[];
  used: number;
  limit: number;
  /** The model that writes from a photo is connected. */
  connected: boolean;
  /** Just came back from removing a product. */
  removed: boolean;
};

export function ListingsView({ listings, used, limit, connected, removed }: ListingsViewProps) {
  const { drafts, approved } = usePanel();
  const { write, queued, failures, written, settle, syncing } = usePanelWriter();
  /** A draft was written from a card, not from the field above. */
  const [ready, setReady] = useState(false);
  // Out of the address, so that a reload does not say it again.
  useEffect(() => {
    if (removed) window.history.replaceState(null, "", panelRoutes.listings);
  }, [removed]);
  const [gone] = useState(removed);
  const [filter, setFilter] = useState<ListingStatus | "all">("all");

  // A text on its way to the marketplace shows here as it stands in the queue.
  const drafted = [...drafts, ...approved].filter((draft) => draft.type === "listing" && !draft.sent);
  const all = listings.map((listing): Listing & { draftId?: string } => {
    const draft = drafted.find((other) => other.type === "listing" && other.productId === listing.id);
    if (draft?.type !== "listing") return listing;
    const status = draft.decision === "approved" ? "approved" : "waiting";
    return { ...listing, title: draft.title, price: draft.price, marketplaces: draft.marketplaces, status, draftId: draft.id };
  });
  const rows = all.filter(({ status }) => filter === "all" || status === filter);
  const list = useGlide<HTMLUListElement>(rows.map(({ id }) => id));
  const count = (status: ListingStatus) => all.filter((listing) => listing.status === status).length;
  const statuses = (["live", "approved", "waiting", "draft"] as const).filter((status) => status !== "approved" || count(status) || filter === status);

  return (
    <>
      <Outcome text={gone ? "Ürün Vendora’dan kaldırıldı." : undefined} className="mb-5" />
      <div data-cascade="" className="grid gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <PhotoDrop connected={connected} writing={queued.length} onWrite={write} />
        <section aria-labelledby="ilan-hakki" className="flex flex-col justify-between gap-3 rounded-xl bg-dark p-5 text-white md:p-6">
          <div className="flex items-start justify-between gap-3">
            <h2 id="ilan-hakki" className="text-ui text-on-dark-muted">Bu ayki ilan hakkın</h2>
            <Link href={panelRoutes.plan} className="-my-3 flex min-h-11 items-center rounded-sm text-xs text-accent underline underline-offset-3">
              Paketi gör
            </Link>
          </div>
          <p className="text-figure">
            <Metric value={String(used)} delay={220} /> <span className="text-base font-normal text-on-dark-muted">/ {limit}</span>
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
            ...statuses.map((status) => ({ value: status, label: listingLooks[status].label, count: count(status) })),
          ]}
        />
        <p role="status" className="text-ui text-muted">{rows.length} ilan gösteriliyor</p>
      </div>
      <Outcome text={ready ? "İlan taslağı onayını bekliyor. Fiyatını ekleyip kontrol et." : undefined} className="mt-5" />
      <ul ref={list} aria-label="İlanlar" data-cascade="" className="relative mt-5 grid grid-cols-[repeat(auto-fill,minmax(min(100%,14rem),1fr))] gap-4">
        {rows.map((listing) => {
          const { tone, label } = listingLooks[listing.status];
          const writing = queued.includes(listing.id);
          const updating = syncing && written.has(listing.id);
          const failure = listing.status === "draft" && !writing ? failures.get(listing.id) : undefined;
          // Real states only: the check comes with the stored draft, not before it.
          const work = writing
            ? queued[0] === listing.id ? "writing" : "next"
            : failure ? "failed" : written.has(listing.id) && listing.status === "waiting" ? "done" : undefined;
          return (
            <li key={listing.id} data-row={listing.id} className="flex flex-col overflow-clip rounded-lg bg-card">
              <ListingPicture listing={listing} work={work} onDone={() => settle(listing.id)} />
              <div className="flex flex-1 flex-col p-4">
                <h2 className={cx(work === "done" && pictures.written, "text-sm leading-snug font-medium")}>{listing.title}</h2>
                <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                  <p className="font-semibold">{listing.price ? priceText(listing.price) : "[FİYAT]"}</p>
                  <StatusBadge tone={tone}>{label}</StatusBadge>
                </div>
                <ul aria-label="Pazaryerleri" className="mt-3 flex flex-wrap gap-2">
                  {(listing.marketplaces.length ? listing.marketplaces.map((name) => marketplaceNames[name]) : ["Pazaryeri seçilmedi"]).map((name) => (
                    <li key={name} className="rounded-full bg-fill px-3 py-1 text-2xs">{name}</li>
                  ))}
                </ul>
                <div className="mt-auto grid gap-3 pt-3">
                  {connected && listing.photo && listing.status === "draft" && (
                    <div>
                      <div role="alert">{failure && <FieldError id={`yazilamadi-${listing.id}`}>{failure}</FieldError>}</div>
                      <Button
                        size="sm"
                        fullWidth
                        className={cx(failure && "mt-3")}
                        aria-label={`${writing ? "İlan yazılıyor" : failure ? "Yeniden dene" : "İlanı yazdır"}: ${listing.title}`}
                        aria-disabled={queued.length > 0 || updating}
                        onClick={async () => {
                          if (queued.length || updating) return;
                          setReady(false);
                          setReady((await write([listing.id])) > 0);
                        }}
                      >
                        <SwapLabel>{writing ? "İlan yazılıyor…" : updating ? "Güncelleniyor…" : failure ? "Yeniden dene" : "İlanı yazdır"}</SwapLabel>
                      </Button>
                    </div>
                  )}
                  {listing.status === "waiting" && (
                    <ButtonLink
                      href={`${panelRoutes.queue}?taslak=${listing.draftId}`}
                      size="sm"
                      fullWidth
                      data-arrows=""
                      trailingIcon={<ArrowPair />}
                    >
                      Onaya git
                    </ButtonLink>
                  )}
                  <ButtonLink
                    href={`${panelRoutes.listings}/${listing.id}`}
                    variant="secondary"
                    size="sm"
                    fullWidth
                    aria-label={`Düzenle: ${listing.title}`}
                  >
                    Düzenle
                  </ButtonLink>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
      {!rows.length && (
        <EmptyState scene={all.length ? "search" : "listings"} title={all.length ? "Bu durumda ilan yok" : "Henüz ilan yok"}>
          {all.length ? "Başka bir durum seç ya da yeni bir ürün fotoğrafı ekle." : "Eklediğin ilk ürün fotoğrafı burada taslak olarak görünür."}
        </EmptyState>
      )}
    </>
  );
}
