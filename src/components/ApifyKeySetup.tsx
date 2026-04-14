"use client";

import { useEffect, useState } from "react";

export function ApifyKeySetup() {
  const [hasKey, setHasKey] = useState<boolean | null>(null);
  const [value, setValue] = useState("");
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/apify-key")
      .then((r) => r.json())
      .then((d: { hasKey: boolean }) => setHasKey(d.hasKey))
      .catch(() => setHasKey(false));
  }, []);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    const res = await fetch("/api/apify-key", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ apifyKey: value.trim() }),
    });
    if (!res.ok) {
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      setError(data.error ?? `Failed (${res.status})`);
      setSaving(false);
      return;
    }
    setHasKey(true);
    setEditing(false);
    setValue("");
    setSaving(false);
  }

  return (
    <section className="card">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-base font-semibold text-neutral-900">
            Apify API key
          </h2>
          <p className="mt-1 text-sm text-neutral-600">
            Your key is encrypted at rest (AES-256-GCM) and only decrypted
            on the server when running a search.{" "}
            <a
              href="https://console.apify.com/account/integrations"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-brand-700 hover:underline"
            >
              Get one from Apify →
            </a>
          </p>
        </div>
        {hasKey !== null && (
          <span
            className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
              hasKey
                ? "bg-brand-100 text-brand-700"
                : "bg-amber-100 text-amber-800"
            }`}
          >
            {hasKey ? "configured" : "missing"}
          </span>
        )}
      </div>

      {(!hasKey || editing) && (
        <form onSubmit={save} className="mt-4 flex flex-col gap-3 sm:flex-row">
          <input
            type="password"
            required
            minLength={10}
            placeholder="apify_api_..."
            className="input flex-1"
            value={value}
            onChange={(e) => setValue(e.target.value)}
          />
          <button type="submit" disabled={saving} className="btn-primary">
            {saving ? "Saving…" : "Save key"}
          </button>
          {editing && (
            <button
              type="button"
              onClick={() => {
                setEditing(false);
                setValue("");
                setError(null);
              }}
              className="btn-secondary"
            >
              Cancel
            </button>
          )}
        </form>
      )}
      {hasKey && !editing && (
        <button
          type="button"
          onClick={() => setEditing(true)}
          className="btn-secondary mt-4"
        >
          Replace key
        </button>
      )}
      {error && (
        <p className="mt-3 text-sm text-red-600" role="alert">
          {error}
        </p>
      )}
    </section>
  );
}
