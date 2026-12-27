"use client";

import Image from "next/image";
import { useState } from "react";
import type { ReactNode } from "react";
import { cx } from "@/lib/cx";
import { prefersReducedMotion } from "@/lib/motion";
import { LookBox } from "../overview/LookBox";
import styles from "./PhotoStage.module.css";
import { watchPhoto } from "./photoTravel";

/** The address carries a key that changes with every visit. The file is what counts. */
const fileOf = (src?: string) => src?.split("?")[0];

/**
 * The photo of a product as a small stage. It leans towards the mouse, finder
 * corners close around it while a new file is on its way, and the new photo
 * opens like a shutter over the old one once the browser really has it.
 */
export function PhotoStage({ id, src, alt, busy, ground, children }: {
  /** The product. Its card in the list has the same photo. */
  id: string;
  src?: string;
  alt: string;
  /** A file is being sent right now. */
  busy: boolean;
  /** Colors of the place without a photo. */
  ground: string;
  /** Stands here as long as there is no photo. */
  children: ReactNode;
}) {
  const [shot, setShot] = useState<{ src?: string; before?: string; fresh?: boolean }>({ src });
  if (src !== shot.src) {
    setShot(fileOf(src) === fileOf(shot.src) ? { ...shot, src } : { src, before: shot.src, fresh: true });
  }
  const settle = () => setShot((last) => ({ src: last.src }));

  return (
    <LookBox className={cx(styles.stage, "mt-4 block w-full max-w-96")} data-busy={busy || undefined}>
      <span className={cx(styles.plate, "relative block aspect-square")}>
        <span
          ref={watchPhoto}
          data-photo-id={id}
          data-photo-at="stage"
          className={cx("absolute inset-0 grid place-items-center overflow-clip rounded-lg", src ? "bg-fill" : ground)}
        >
          {/* One list with keys: the old photo keeps its element and does not load again. */}
          {[shot.before, src].map((address, index) =>
            address && (
              <Shot
                key={fileOf(address)}
                src={address}
                alt={index ? alt : ""}
                fresh={index === 1 && shot.fresh}
                onOpen={settle}
              />
            ),
          )}
          {!src && children}
        </span>
        <svg aria-hidden="true" className={styles.rim}>
          <rect width="100%" height="100%" rx="21" pathLength={1} className={styles.edge} />
          <rect width="100%" height="100%" rx="21" pathLength={1} className={styles.runner} />
        </svg>
        <svg aria-hidden="true" viewBox="0 0 100 100" fill="none" className={styles.finder}>
          <path d="M9 21v-7a5 5 0 0 1 5-5h7" />
          <path d="M79 9h7a5 5 0 0 1 5 5v7" />
          <path d="M91 79v7a5 5 0 0 1-5 5h-7" />
          <path d="M21 91h-7a5 5 0 0 1-5-5v-7" />
        </svg>
      </span>
    </LookBox>
  );
}

/** One photo. A fresh one stays closed until it has loaded. */
function Shot({ src, alt, fresh, onOpen }: { src: string; alt: string; fresh?: boolean; onOpen: () => void }) {
  const [loaded, setLoaded] = useState(false);
  /** Decided once: a photo that has opened does not enter a second time. */
  const [entrance] = useState(fresh ? styles.fresh : styles.photo);

  /** It is there, or it will not come. Either way nothing may stay closed. */
  function arrive() {
    setLoaded(true);
    if (fresh && prefersReducedMotion()) onOpen();
  }

  return (
    <span
      data-loaded={loaded || undefined}
      className={cx(entrance, "absolute inset-0 bg-fill")}
      onAnimationEnd={({ target, currentTarget, pseudoElement }) => {
        if (fresh && target === currentTarget && !pseudoElement) onOpen();
      }}
    >
      {/* The address is private and lasts an hour, so the server must not keep a copy. */}
      <Image
        src={src}
        alt={alt}
        fill
        unoptimized
        className="object-contain"
        onLoad={arrive}
        onError={arrive}
      />
    </span>
  );
}
