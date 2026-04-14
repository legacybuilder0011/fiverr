import { NextResponse } from "next/server";

import { createClient } from "@/lib/supabase/server";

export const runtime = "nodejs";

export async function GET() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "not authenticated" }, { status: 401 });
  }

  const { data, error } = await supabase
    .from("searches")
    .select(
      "id, keyword, created_at, generated_gigs ( id, title )"
    )
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(50);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const items = (data ?? []).map((row) => {
    const gig = Array.isArray(row.generated_gigs)
      ? row.generated_gigs[0]
      : (row.generated_gigs as { id: string; title: string } | null);
    return {
      id: row.id,
      keyword: row.keyword,
      createdAt: row.created_at,
      gigId: gig?.id ?? null,
      title: gig?.title ?? null,
    };
  });

  return NextResponse.json({ items });
}
