import Image from "next/image";
import { cx } from "@/lib/cx";
import type { Listing } from "@/lib/panel/types";
import { productIcons } from "../icons";
import { productTones } from "../names";
import styles from "./Listings.module.css";
import { watchPhoto } from "./photoTravel";
import { WritingScene, type WritingState } from "./WritingScene";

export function ListingPicture({ listing: { id, kind, photo }, work, onDone }: {
  listing: Listing;
  /** What the agent does with this photo, or has just done. */
  work?: WritingState;
  onDone?: () => void;
}) {
  const Icon = productIcons[kind];
  return (
    <div
      ref={watchPhoto}
      data-photo-id={id}
      data-photo-at="card"
      className={cx("relative grid h-38 shrink-0 place-items-center overflow-clip", productTones[kind])}
    >
      {photo ? (
        // The address is private and lasts an hour, so the server must not keep a copy.
        <Image src={photo} alt="" fill unoptimized className={cx(styles.picture, "object-cover")} />
      ) : (
        <Icon strokeWidth={1.8} className={cx(styles.picture, "size-9")} />
      )}
      {work && <WritingScene state={work} onDone={onDone} />}
    </div>
  );
}
