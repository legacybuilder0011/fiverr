"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import type { HistoryItem } from "@/lib/types";

export function HistorySidebar() {
  const [items, setItems] = useState<HistoryItem[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const res = await fetch("/api/history");
        if (!res.ok) throw new Error(`failed (${res.status})`);
        const data = (await res.json()) as { items: HistoryItem[] };
        if (!cancelled) setItems(data.items);
      } catch (e) {
        if (!cancelled) setError((e as Error).message);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="card">
      <h2 className="text-sm font-semibold uppercase tracking-wide text-neutral-500">
        History
      </h2>
      {error && <p className="mt-3 text-xs text-red-600">{error}</p>}
      {!items && !error && (
        <p className="mt-3 text-xs text-neutral-500">Loading…</p>
      )}
      {items && items.length === 0 && (
        <p className="mt-3 text-xs text-neutral-500">No searches yet.</p>
      )}
      {items && items.length > 0 && (
        <ul className="mt-3 space-y-2">
          {items.map((it) => (
            <li key={it.id} className="text-sm">
              {it.gigId ? (
                <Link
                  href={`/dashboard/gig/${it.gigId}`}
                  className="block rounded-md px-2 py-1.5 hover:bg-neutral-100"
                >
                  <div className="truncate font-medium text-neutral-900">
                    {it.keyword}
                  </div>
                  <div className="truncate text-xs text-neutral-500">
                    {new Date(it.createdAt).toLocaleString()}
                  </div>
                </Link>
              ) : (
                <div className="px-2 py-1.5 text-neutral-400">
                  {it.keyword}
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
