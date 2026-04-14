"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import type { GeneratedGig } from "@/lib/types";

export interface GenerateResponse extends GeneratedGig {
  id: string;
  searchId: string;
  keyword: string;
  createdAt: string;
  patternsSummary: string;
  sampleSize: number;
}

export function KeywordForm({
  onResult,
}: {
  onResult: (result: GenerateResponse) => void;
}) {
  const router = useRouter();
  const [keyword, setKeyword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [stage, setStage] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!keyword.trim()) return;
    setLoading(true);
    setError(null);
    setStage("Scraping Fiverr pages 1–3 and generating gig assets…");
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ keyword: keyword.trim() }),
      });
      const data = (await res.json()) as
        | (GenerateResponse & { error?: undefined })
        | { error: string; stage?: string };
      if (!res.ok || "error" in data) {
        setError(("error" in data && data.error) || `Failed (${res.status})`);
        setStage(null);
        setLoading(false);
        return;
      }
      onResult(data);
      router.refresh();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
      setStage(null);
    }
  }

  return (
    <section className="card">
      <h2 className="text-base font-semibold text-neutral-900">
        Target keyword
      </h2>
      <p className="mt-1 text-sm text-neutral-600">
        Enter the phrase a buyer would type into Fiverr search. Prefer
        long-tail, low-competition phrases (e.g. &quot;logo design for dentists&quot;).
      </p>
      <form onSubmit={submit} className="mt-4 flex flex-col gap-3 sm:flex-row">
        <input
          type="text"
          required
          minLength={2}
          maxLength={100}
          placeholder="e.g. logo design for dentists"
          className="input flex-1"
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          disabled={loading}
        />
        <button type="submit" disabled={loading} className="btn-primary">
          {loading ? "Generating…" : "Generate gig"}
        </button>
      </form>
      {stage && (
        <p className="mt-3 text-sm text-neutral-500">{stage} (may take ~30–60s)</p>
      )}
      {error && (
        <p className="mt-3 text-sm text-red-600" role="alert">
          {error}
        </p>
      )}
    </section>
  );
}
