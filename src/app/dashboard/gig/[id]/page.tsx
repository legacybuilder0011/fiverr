import Link from "next/link";
import { notFound } from "next/navigation";

import { ResultsPanel } from "@/components/ResultsPanel";
import { createClient } from "@/lib/supabase/server";

export const runtime = "nodejs";

export default async function SavedGigPage({
  params,
}: {
  params: { id: string };
}) {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("generated_gigs")
    .select(
      "id, title, tags, description, faqs, thumbnail_concept, profile_bio, created_at, searches ( keyword )"
    )
    .eq("id", params.id)
    .maybeSingle();

  if (error || !data) notFound();

  const search = Array.isArray(data.searches)
    ? data.searches[0]
    : (data.searches as { keyword: string } | null);

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/dashboard"
          className="text-sm font-semibold text-brand-700 hover:underline"
        >
          ← Back to dashboard
        </Link>
        <h1 className="mt-2 text-2xl font-bold">
          {search?.keyword ?? "Saved gig"}
        </h1>
        <p className="mt-1 text-sm text-neutral-500">
          Generated {new Date(data.created_at).toLocaleString()}
        </p>
      </div>

      <ResultsPanel
        result={{
          title: data.title,
          tags: data.tags as string[],
          description: data.description,
          faqs: data.faqs as { question: string; answer: string }[],
          thumbnailConcept: data.thumbnail_concept,
          profileBio: data.profile_bio,
          keyword: search?.keyword,
        }}
      />
    </div>
  );
}
