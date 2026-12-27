"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { order } from "@/components/marketing/service-previews/order";
import { cx } from "@/lib/cx";
import { searchable } from "@/lib/panel/format";
import { EmptyScene } from "./empty/EmptyScene";
import { SearchIcon } from "./icons";
import { watchSearch } from "./overview/searchMotion";
import styles from "./PanelSearch.module.css";

export type SearchEntry = { key: string; label: string; detail: string; href: string };

const wordsOf = (text: string) => searchable(text).split(/\s+/).filter(Boolean);

/** Looks through what the page already has. The text goes nowhere. */
export function PanelSearch({ entries, className }: { entries: readonly SearchEntry[]; className?: string }) {
  const id = useId();
  const [query, setQuery] = useState("");
  /** Last text with a word in it: its results stay in the list while it closes. */
  const [lastQuery, setLastQuery] = useState("");
  const [open, setOpen] = useState(false);

  const shown = open && wordsOf(query).length > 0;
  const words = wordsOf(lastQuery);
  const found = words.length
    ? entries
        .filter(({ label, detail }) => {
          const text = searchable(`${label} ${detail}`);
          return words.every((word) => text.includes(word));
        })
        .slice(0, 6)
    : [];

  return (
    <div
      ref={watchSearch}
      role="search"
      className={cx(styles.search, "relative", className)}
      onFocus={() => setOpen(true)}
      onBlur={({ relatedTarget, currentTarget }) => {
        if (!currentTarget.contains(relatedTarget)) setOpen(false);
      }}
      onKeyDown={({ key }) => {
        if (key === "Escape") setOpen(false);
      }}
    >
      <label htmlFor={id} className="sr-only">
        Sipariş, ürün veya müşteri ara
      </label>
      <input
        id={id}
        type="search"
        autoComplete="off"
        value={query}
        onChange={({ target }) => {
          setQuery(target.value);
          if (wordsOf(target.value).length) setLastQuery(target.value);
          setOpen(true);
        }}
        placeholder="Sipariş, ürün veya müşteri ara"
        className="h-12 w-full rounded-full border border-transparent bg-track pr-5 pl-12 text-ellipsis placeholder:text-sm placeholder:text-body md:text-sm"
      />
      <SearchIcon
        className={cx(
          styles.glass,
          "pointer-events-none absolute top-1/2 left-5 size-4.5 -translate-y-1/2 text-muted",
        )}
      />
      <svg aria-hidden="true" data-outline="" className={styles.outline}>
        <path fill="none" stroke="var(--color-ink)" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
      <p role="status" className="sr-only">
        {shown && (found.length ? `${found.length} sonuç` : "Sonuç yok")}
      </p>
      {words.length > 0 && (
        <div
          data-open={shown}
          inert={!shown}
          className={cx(
            styles.results,
            "absolute inset-x-0 top-full isolate z-overlay mt-2 rounded-lg border bg-card p-2 shadow-float",
          )}
        >
          {found.length ? (
            <ul>
              {found.map(({ key, label, detail, href }, i) => (
                <li key={key} className={styles.result} style={order(i)}>
                  <Link
                    href={href}
                    className="hover-fill flex min-h-12 flex-col justify-center rounded-md px-4 py-1 [--hover-fill:var(--color-accent-soft)]"
                  >
                    <span className={cx(styles.text, "text-sm font-medium")}>{label}</span>
                    <span className={cx(styles.text, "text-xs text-muted")}>{detail}</span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <div className="flex items-center gap-4 px-4 py-3">
              <EmptyScene name="search" size="xs" />
              <p className="text-sm text-body">Eşleşen kayıt yok. Farklı bir kelime dene.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
