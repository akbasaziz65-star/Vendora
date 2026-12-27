import Image from "next/image";
import { cx } from "@/lib/cx";
import type { Listing } from "@/lib/panel/types";
import { productIcons } from "../icons";
import { productTones } from "../names";
import styles from "./Listings.module.css";

export function ListingPicture({ listing: { kind, photo } }: { listing: Listing }) {
  const Icon = productIcons[kind];
  return (
    <div className={cx("relative grid h-38 shrink-0 place-items-center overflow-clip", productTones[kind])}>
      {photo ? (
        // The address is private and lasts an hour, so the server must not keep a copy.
        <Image src={photo} alt="" fill unoptimized className={cx(styles.picture, "object-cover")} />
      ) : (
        <Icon strokeWidth={1.8} className={cx(styles.picture, "size-9")} />
      )}
    </div>
  );
}
