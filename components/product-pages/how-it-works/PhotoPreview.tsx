import type { ReactNode } from "react";
import { CameraIcon } from "@/components/marketing/icons";
import { IconBox } from "../shared/IconBox";
import { SparkIcon } from "../shared/icons";
import { PreviewHeader, PreviewNote, StatusPill } from "./PreviewParts";
import { ProductIllustration } from "./ProductIllustration";
import { row } from "./demoRow";
import { sampleListing } from "./sampleListing";

const corners = [
  "top-0 left-0 rounded-tl-sm border-t-2 border-l-2",
  "top-0 right-0 rounded-tr-sm border-t-2 border-r-2",
  "bottom-0 left-0 rounded-bl-sm border-b-2 border-l-2",
  "right-0 bottom-0 rounded-br-sm border-r-2 border-b-2",
];

/** Step 2: a product photo and the draft that comes out of it. */
export function PhotoPreview() {
  return (
    <>
      <PreviewHeader
        label="Adım 2 · Fotoğrafı yükle"
        title="Fotoğraftan taslak hazırlansın."
      />
      <div className="mt-5 grid gap-5 sm:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] sm:gap-7">
        <figure
          {...row(1)}
          className="flex flex-col rounded-md bg-accent-soft p-4"
        >
          <div className="relative grid min-h-40 flex-1 place-items-center">
            {/* The viewfinder closes in on the product once. */}
            <span
              aria-hidden="true"
              data-viewfinder=""
              className="absolute inset-0"
            >
              {corners.map((corner) => (
                <span
                  key={corner}
                  className={`absolute size-5 border-info-ink ${corner}`}
                />
              ))}
            </span>
            <div className="relative w-[min(70%,11rem)]">
              <ProductIllustration data-cup="" className="block w-full" />
              {/* Two opposite translations keep the outline registered with
                  the photo as the shutter reveals the original artwork. */}
              <span data-scan="" aria-hidden="true">
                <span data-shutter="">
                  <ProductIllustration data-outline="" className="block w-full" />
                </span>
              </span>
            </div>
          </div>
          <figcaption className="mt-4 flex items-center gap-3 text-xs text-body">
            <IconBox tone="accent" className="size-9">
              <CameraIcon data-settle="" className="size-4.5" />
            </IconBox>
            Örnek ürün fotoğrafı
          </figcaption>
        </figure>

        <div className="min-w-0">
          <div {...row(2)}>
            <StatusPill tone="soft" icon={<SparkIcon />}>
              Ajanın taslağı
            </StatusPill>
          </div>
          <dl className="mt-3 grid gap-3">
            <Field order={3} label="Başlık">
              <span className="font-medium">{sampleListing.title}</span>
            </Field>
            <Field order={4} label="Açıklama">
              {sampleListing.description}
            </Field>
            <Field order={5} label="Kategori">
              {sampleListing.category}
            </Field>
            <div {...row(6)}>
              <dt className="text-xs text-muted">Anahtar kelimeler</dt>
              <dd>
                <ul data-keywords="" className="mt-2 flex flex-wrap gap-2">
                  {sampleListing.keywords.map((keyword) => (
                    <li
                      key={keyword}
                      className="rounded-full bg-fill px-3 py-1 text-xs text-ink"
                    >
                      {keyword}
                    </li>
                  ))}
                </ul>
              </dd>
            </div>
          </dl>
        </div>
      </div>
      <PreviewNote order={7}>
        Örnek ekran. Burada fotoğraf yüklenmez, metinler önceden yazıldı.
      </PreviewNote>
    </>
  );
}

function Field({
  order,
  label,
  children,
}: {
  order: number;
  label: string;
  children: ReactNode;
}) {
  return (
    <div {...row(order)} className="border-b pb-3">
      <dt className="text-xs text-muted">{label}</dt>
      <dd className="mt-1 text-sm leading-normal text-pretty">{children}</dd>
    </div>
  );
}
