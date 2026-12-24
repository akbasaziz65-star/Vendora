"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { cx } from "@/lib/cx";
import { searchable } from "@/lib/panel/format";
import { SearchIcon } from "./icons";

export type SearchEntry = { key: string; label: string; detail: string; href: string };

/** Looks through what the page already has. The text goes nowhere. */
export function PanelSearch({ entries, className }: { entries: readonly SearchEntry[]; className?: string }) {
  const id = useId();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);

  const words = searchable(query).split(/\s+/).filter(Boolean);
  const found = words.length
    ? entries
        .filter(({ label, detail }) => {
          const text = searchable(`${label} ${detail}`);
          return words.every((word) => text.includes(word));
        })
        .slice(0, 6)
    : [];
  const shown = open && words.length > 0;

  return (
    <div
      role="search"
      className={cx("relative", className)}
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
      <SearchIcon className="pointer-events-none absolute top-1/2 left-5 size-4.5 -translate-y-1/2 text-muted" />
      <input
        id={id}
        type="search"
        autoComplete="off"
        value={query}
        onChange={({ target }) => {
          setQuery(target.value);
          setOpen(true);
        }}
        placeholder="Sipariş, ürün veya müşteri ara"
        className="h-12 w-full rounded-full border border-transparent bg-track pr-5 pl-12 text-ellipsis placeholder:text-sm placeholder:text-body md:text-sm"
      />
      <p role="status" className="sr-only">
        {shown && (found.length ? `${found.length} sonuç` : "Sonuç yok")}
      </p>
      {shown && (
        <div className="absolute inset-x-0 top-full isolate z-overlay mt-2 animate-fade-up rounded-lg border bg-card p-2 shadow-float">
          {found.length ? (
            <ul>
              {found.map(({ key, label, detail, href }) => (
                <li key={key}>
                  <Link href={href} className="hover-fill flex min-h-12 flex-col justify-center rounded-md px-4 py-1">
                    <span className="text-sm font-medium">{label}</span>
                    <span className="text-xs text-muted">{detail}</span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="px-4 py-3 text-sm text-body">Eşleşen kayıt yok. Farklı bir kelime dene.</p>
          )}
        </div>
      )}
    </div>
  );
}
