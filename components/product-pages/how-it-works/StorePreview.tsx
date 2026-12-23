import { CheckIcon } from "@/components/marketing/icons";
import { IconBox } from "../shared/IconBox";
import type { IconBoxTone } from "../shared/IconBox";
import { PreviewHeader, PreviewNote, StatusPill } from "./PreviewParts";
import { row } from "./demoRow";

/** Placeholder rows of a sample screen, not a list of integrations. */
const stores: readonly {
  name: string;
  tone: IconBoxTone;
  products?: number;
}[] = [
  { name: "Trendyol", tone: "warning", products: 42 },
  { name: "Hepsiburada", tone: "info", products: 18 },
  { name: "Etsy", tone: "dark" },
];

/**
 * Step 1: how a list of connected stores could look. Between a store and its
 * state runs a line: a question goes over, the answer comes back, and only
 * then the tick is there. For the store that is not connected the question
 * gets lost half way.
 */
export function StorePreview() {
  return (
    <>
      <PreviewHeader
        label="Adım 1 · Mağazanı bağla"
        title="Satış yaptığın yerleri seç."
      />
      <ul className="mt-5 grid gap-4">
        {stores.map(({ name, tone, products }, index) => (
          <li
            key={name}
            data-store=""
            data-connected={products ? "" : undefined}
            {...row(index + 1)}
            className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-4 gap-y-2 rounded-md bg-ground p-4 min-[26rem]:grid-cols-[auto_minmax(0,1fr)_auto] min-[32rem]:grid-cols-[auto_auto_minmax(0,1fr)_auto]"
          >
            <span data-letter="" className="grid">
              <IconBox tone={tone} className="size-11 font-semibold">
                {name[0]}
              </IconBox>
            </span>
            <div className="min-w-0">
              <p translate="no" className="leading-snug font-medium">
                {name}
              </p>
              <p className="text-xs text-muted">
                {products ? `${products} örnek ürün` : "Henüz bağlanmadı"}
              </p>
            </div>
            <span data-bridge="" aria-hidden="true" className="max-[32rem]:hidden">
              {products && <span data-wire="" />}
              <span data-signal="out" />
              {products && <span data-signal="back" />}
            </span>
            {/* On narrow phones the state moves under the name. */}
            <div data-state="" className="max-[26rem]:col-start-2">
              {products ? (
                <StatusPill tone="success" icon={<CheckIcon />}>
                  Bağlandı
                </StatusPill>
              ) : (
                <StatusPill
                  tone="neutral"
                  icon={
                    <span className="m-1 size-1.5 rounded-full border border-current" />
                  }
                >
                  Bağlı değil
                </StatusPill>
              )}
            </div>
          </li>
        ))}
      </ul>
      <PreviewNote order={4}>
        Örnek ekran. Pazaryeri adları temsilidir, burada gerçek bir hesap
        bağlanmaz.
      </PreviewNote>
    </>
  );
}
