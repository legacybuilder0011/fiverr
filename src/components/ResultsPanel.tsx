"use client";

import { useState } from "react";

import type { GeneratedGig } from "@/lib/types";

interface ResultsPanelProps {
  result: GeneratedGig & {
    keyword?: string;
    patternsSummary?: string;
    sampleSize?: number;
  };
}

export function ResultsPanel({ result }: ResultsPanelProps) {
  return (
    <section className="space-y-6">
      {result.patternsSummary && (
        <div className="rounded-md bg-brand-50 p-4 text-sm text-brand-900 ring-1 ring-brand-100">
          <strong className="font-semibold">Pattern analysis:</strong>{" "}
          {result.patternsSummary}
        </div>
      )}

      <Field
        label="Gig title"
        hint={`${result.title.length}/80 chars`}
        value={result.title}
      />

      <div className="card">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wide text-neutral-500">
              Tags (5)
            </h3>
          </div>
          <CopyButton value={result.tags.join(", ")} />
        </div>
        <ul className="mt-3 flex flex-wrap gap-2">
          {result.tags.map((t) => (
            <li
              key={t}
              className="rounded-full bg-neutral-100 px-3 py-1 text-sm font-medium text-neutral-800"
            >
              {t}{" "}
              <span className="ml-1 text-xs text-neutral-500">
                {t.length}/20
              </span>
            </li>
          ))}
        </ul>
      </div>

      <Field
        label="Gig description"
        hint={`${result.description.length}/1200 chars`}
        value={result.description}
        multiline
      />

      <div className="card">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold uppercase tracking-wide text-neutral-500">
            FAQs ({result.faqs.length})
          </h3>
          <CopyButton
            value={result.faqs
              .map((f) => `Q: ${f.question}\nA: ${f.answer}`)
              .join("\n\n")}
          />
        </div>
        <ol className="mt-3 space-y-3">
          {result.faqs.map((f, i) => (
            <li key={i} className="text-sm">
              <div className="font-semibold text-neutral-900">
                {i + 1}. {f.question}
              </div>
              <div className="mt-1 whitespace-pre-wrap text-neutral-700">
                {f.answer}
              </div>
            </li>
          ))}
        </ol>
      </div>

      <Field
        label="Thumbnail concept"
        hint="For high CTR"
        value={result.thumbnailConcept}
        multiline
      />

      <Field
        label="Profile bio"
        hint={`${result.profileBio.length}/600 chars`}
        value={result.profileBio}
        multiline
      />
    </section>
  );
}

function Field({
  label,
  hint,
  value,
  multiline = false,
}: {
  label: string;
  hint?: string;
  value: string;
  multiline?: boolean;
}) {
  return (
    <div className="card">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wide text-neutral-500">
            {label}
          </h3>
          {hint && <p className="text-xs text-neutral-500">{hint}</p>}
        </div>
        <CopyButton value={value} />
      </div>
      <div
        className={`mt-3 rounded-md bg-neutral-50 p-3 text-sm text-neutral-900 ring-1 ring-inset ring-neutral-200 ${
          multiline ? "whitespace-pre-wrap leading-relaxed" : ""
        }`}
      >
        {value}
      </div>
    </div>
  );
}

function CopyButton({ value }: { value: string }) {
  const [copied, setCopied] = useState(false);
  async function onClick() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* ignored */
    }
  }
  return (
    <button
      type="button"
      onClick={onClick}
      className="btn-secondary h-8 px-3 text-xs"
    >
      {copied ? "Copied!" : "Copy"}
    </button>
  );
}
