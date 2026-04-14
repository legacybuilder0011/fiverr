"use client";

import { useState } from "react";

import { ApifyKeySetup } from "@/components/ApifyKeySetup";
import { KeywordForm, type GenerateResponse } from "@/components/KeywordForm";
import { ResultsPanel } from "@/components/ResultsPanel";

export default function DashboardPage() {
  const [result, setResult] = useState<GenerateResponse | null>(null);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Generate a high-ranking gig</h1>
        <p className="mt-1 text-sm text-neutral-600">
          Add your Apify key, enter a keyword, and get a title, tags,
          description, FAQs, thumbnail concept, and profile bio.
        </p>
      </div>

      <ApifyKeySetup />

      <KeywordForm onResult={setResult} />

      {result && <ResultsPanel result={result} />}
    </div>
  );
}
