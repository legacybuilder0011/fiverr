import { NextResponse } from "next/server";

import { createClient } from "@/lib/supabase/server";

export const runtime = "nodejs";

export async function GET(
  _request: Request,
  { params }: { params: { id: string } }
) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "not authenticated" }, { status: 401 });
  }

  const { data, error } = await supabase
    .from("generated_gigs")
    .select(
      "id, search_id, title, tags, description, faqs, thumbnail_concept, profile_bio, created_at, searches ( keyword )"
    )
    .eq("id", params.id)
    .maybeSingle();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  if (!data) {
    return NextResponse.json({ error: "not found" }, { status: 404 });
  }

  const search = Array.isArray(data.searches)
    ? data.searches[0]
    : (data.searches as { keyword: string } | null);

  return NextResponse.json({
    id: data.id,
    searchId: data.search_id,
    keyword: search?.keyword ?? "",
    title: data.title,
    tags: data.tags,
    description: data.description,
    faqs: data.faqs,
    thumbnailConcept: data.thumbnail_concept,
    profileBio: data.profile_bio,
    createdAt: data.created_at,
  });
}
