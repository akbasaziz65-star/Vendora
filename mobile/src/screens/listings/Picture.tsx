import { useState } from "react";
import { productIcons } from "@/components/panel/icons";
import { productTones } from "@/components/panel/names";
import { cx } from "@/lib/cx";
import type { Listing } from "@/lib/panel/types";

/** The photo. Without one, or when it cannot be loaded, the icon of the kind. */
export function Picture({ listing: { kind, photo }, className }: { listing: Pick<Listing, "kind" | "photo">; className?: string }) {
  const [broken, setBroken] = useState<string>();
  const Icon = productIcons[kind];
  return (
    <span className={cx("grid place-items-center overflow-clip", productTones[kind], className)}>
      {photo && photo !== broken ? (
        // There is no Next.js on the phone.
        // eslint-disable-next-line @next/next/no-img-element
        <img src={photo} alt="" loading="lazy" onError={() => setBroken(photo)} className="size-full object-cover" />
      ) : (
        <Icon className="size-7" />
      )}
    </span>
  );
}
