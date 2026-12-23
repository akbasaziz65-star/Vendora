import type { ReactNode } from "react";
import { CheckIcon, ClockIcon, PersonIcon } from "@/components/marketing/icons";
import { cx } from "@/lib/cx";
import { LockIcon, PencilIcon } from "../shared/icons";
import { PreviewHeader, PreviewNote, StatusPill, Words } from "./PreviewParts";
import { ProductIllustration } from "./ProductIllustration";
import { row } from "./demoRow";
import { sampleListing } from "./sampleListing";

/**
 * Step 3: the draft during review. It shows states and has no buttons. The
 * pencil writes the seller's note, then the work is handed to the seller and
 * waits there. The way to publication stays open.
 */
export function ReviewPreview() {
  return (
    <>
      <PreviewHeader
        label="Adım 3 · Onayla, yayınla"
        title="Kontrol et, gerekirse düzelt."
      />

      <div
        {...row(1)}
        className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-3 rounded-md bg-ground p-4"
      >
        <span
          data-seat=""
          className="grid size-14 shrink-0 place-items-center rounded-md bg-accent-soft"
        >
          <ProductIllustration data-cup="" className="w-11" />
        </span>
        <div className="min-w-24 flex-1">
          <p className="leading-snug font-medium">{sampleListing.name}</p>
          <p className="text-xs text-muted">Taslak ilan</p>
        </div>
        <StatusPill tone="warning" icon={<ClockIcon />}>
          Onayını bekliyor
        </StatusPill>
      </div>

      <dl className="mt-1">
        <ReviewField order={2} label="Başlık" state="ready">
          {sampleListing.title}
        </ReviewField>
        <ReviewField order={3} label="Açıklama" state="edited">
          {sampleListing.description}{" "}
          <ins
            data-note=""
            className="rounded-sm bg-accent-soft box-decoration-clone px-1 text-info-ink no-underline"
          >
            <Words>{sampleListing.sellerNote}</Words>
          </ins>
        </ReviewField>
        <ReviewField order={4} label="Kategori" state="ready" last>
          {sampleListing.category}
        </ReviewField>
      </dl>

      <ol
        data-decision=""
        role="list"
        aria-label="Taslağın durumu"
        {...row(5)}
        className="mt-3 grid grid-cols-3 rounded-md bg-ink px-2 py-4 text-center text-xs text-white"
      >
        <Stage icon={<CheckIcon />} look="bg-accent text-ink">
          Taslak hazır
        </Stage>
        <Stage icon={<PersonIcon />} look="bg-white text-ink" way="passed">
          Karar sende
        </Stage>
        <Stage
          icon={<LockIcon />}
          look="bg-shell text-on-dark-muted"
          way="open"
          muted
        >
          Yayınlanmadı
        </Stage>
      </ol>
      <PreviewNote order={6}>
        Örnek ekran. Sen izin vermedikçe hiçbir şey yayınlanmaz.
      </PreviewNote>
    </>
  );
}

function ReviewField({
  order,
  label,
  state,
  last,
  children,
}: {
  order: number;
  label: string;
  state: "ready" | "edited";
  last?: boolean;
  children: ReactNode;
}) {
  return (
    <div
      {...row(order)}
      className={cx(
        "grid items-start gap-x-4 gap-y-2 py-3 sm:grid-cols-[5rem_minmax(0,1fr)_auto]",
        !last && "border-b",
      )}
    >
      <dt className="text-xs text-muted sm:pt-0.5">{label}</dt>
      <dd className="text-sm leading-normal text-pretty">{children}</dd>
      <dd data-edited={state === "edited" ? "" : undefined}>
        {state === "edited" ? (
          <StatusPill tone="soft" icon={<PencilIcon />}>
            Sen ekledin
          </StatusPill>
        ) : (
          <StatusPill tone="success" icon={<CheckIcon />}>
            Uygun
          </StatusPill>
        )}
      </dd>
    </div>
  );
}

function Stage({
  icon,
  look,
  way,
  muted,
  children,
}: {
  icon: ReactNode;
  look: string;
  /** The line that leads here. The first stage has none. */
  way?: "passed" | "open";
  muted?: boolean;
  children: ReactNode;
}) {
  return (
    <li
      className={cx(
        "relative flex flex-col items-center gap-2 px-1 leading-snug",
        muted && "text-on-dark-muted",
      )}
    >
      {way && (
        // From the circle before it to its own, 8px short of both.
        <span
          aria-hidden="true"
          data-connector={way}
          className={cx(
            "absolute top-4 right-[calc(50%+1.5rem)] left-[calc(-50%+1.5rem)] h-px",
            way === "passed" ? "bg-muted" : "border-t border-dashed border-muted",
          )}
        >
          {way === "passed" && (
            <>
              <span data-fill="" />
              <span data-bead="" />
            </>
          )}
        </span>
      )}
      <span
        aria-hidden="true"
        data-stop=""
        className={cx(
          "grid size-8 place-items-center rounded-full [&_svg]:size-4",
          look,
        )}
      >
        {icon}
      </span>
      {children}
    </li>
  );
}
