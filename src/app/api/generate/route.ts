import { NextResponse } from "next/server";
import { z } from "zod";

import { analyzeGigPatterns } from "@/lib/analyze-patterns";
import { scrapeFiverrGigs } from "@/lib/apify";
import { generateGigAssets } from "@/lib/claude-generator";
import { decrypt } from "@/lib/crypto";
import { filterQualityGigs } from "@/lib/filter-gigs";
import { createClient, createServiceClient } from "@/lib/supabase/server";
import type { RawGig } from "@/lib/types";

export const runtime = "nodejs";
export const maxDuration = 60;

const bodySchema = z.object({
  keyword: z.string().trim().min(2).max(100),
});

const CACHE_TTL_HOURS = 24;

export async function POST(request: Request) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json(
      { error: "not authenticated" },
      { status: 401 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "invalid JSON", stage: "parse" },
      { status: 400 }
    );
  }

  const parsed = bodySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "keyword must be 2-100 characters", stage: "validate" },
      { status: 400 }
    );
  }
  const keyword = parsed.data.keyword;
  const keywordKey = keyword.toLowerCase().trim();

  try {
    // 1. Load + decrypt the user's Apify key.
    const { data: profile, error: profileErr } = await supabase
      .from("profiles")
      .select(
        "encrypted_apify_key, encrypted_apify_iv, encrypted_apify_tag"
      )
      .eq("id", user.id)
      .maybeSingle();

    if (profileErr) {
      return NextResponse.json(
        { error: profileErr.message, stage: "load-profile" },
        { status: 500 }
      );
    }
    if (
      !profile?.encrypted_apify_key ||
      !profile.encrypted_apify_iv ||
      !profile.encrypted_apify_tag
    ) {
      return NextResponse.json(
        { error: "Add your Apify API key first.", stage: "apify-key-missing" },
        { status: 400 }
      );
    }

    const apifyKey = decrypt({
      ciphertext: profile.encrypted_apify_key,
      iv: profile.encrypted_apify_iv,
      tag: profile.encrypted_apify_tag,
    });

    // 2. Cache check.
    const service = createServiceClient();
    const { data: cached } = await service
      .from("scraped_cache")
      .select("raw_data, scraped_at")
      .eq("keyword", keywordKey)
      .maybeSingle();

    let rawGigs: RawGig[];
    const now = Date.now();
    const cacheValid =
      cached?.scraped_at &&
      now - new Date(cached.scraped_at).getTime() <
        CACHE_TTL_HOURS * 60 * 60 * 1000;

    if (cacheValid && Array.isArray(cached?.raw_data)) {
      rawGigs = cached.raw_data as RawGig[];
    } else {
      rawGigs = await scrapeFiverrGigs(apifyKey, keyword);
      await service
        .from("scraped_cache")
        .upsert(
          {
            keyword: keywordKey,
            raw_data: rawGigs,
            scraped_at: new Date().toISOString(),
          },
          { onConflict: "keyword" }
        );
    }

    // 3. Filter to quality sellers.
    const filtered = filterQualityGigs(rawGigs);
    if (filtered.length < 5) {
      return NextResponse.json(
        {
          error:
            "Not enough quality competitor data returned for this keyword. Try a related long-tail phrase.",
          stage: "filter",
          totalScraped: rawGigs.length,
          qualityMatches: filtered.length,
        },
        { status: 422 }
      );
    }

    // 4. Pattern analysis.
    const patterns = analyzeGigPatterns(filtered, keyword);

    // 5. Generate with Claude.
    const assets = await generateGigAssets({ keyword, patterns });

    // 6. Persist.
    const { data: searchRow, error: searchErr } = await supabase
      .from("searches")
      .insert({ user_id: user.id, keyword })
      .select("id")
      .single();
    if (searchErr || !searchRow) {
      return NextResponse.json(
        { error: searchErr?.message ?? "failed to save search", stage: "save-search" },
        { status: 500 }
      );
    }

    const { data: gigRow, error: gigErr } = await supabase
      .from("generated_gigs")
      .insert({
        user_id: user.id,
        search_id: searchRow.id,
        title: assets.title,
        tags: assets.tags,
        description: assets.description,
        faqs: assets.faqs,
        thumbnail_concept: assets.thumbnailConcept,
        profile_bio: assets.profileBio,
      })
      .select("id, created_at")
      .single();
    if (gigErr || !gigRow) {
      return NextResponse.json(
        { error: gigErr?.message ?? "failed to save gig", stage: "save-gig" },
        { status: 500 }
      );
    }

    return NextResponse.json({
      id: gigRow.id,
      searchId: searchRow.id,
      keyword,
      createdAt: gigRow.created_at,
      ...assets,
      patternsSummary: patterns.summary,
      sampleSize: patterns.sampleSize,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return NextResponse.json(
      { error: message, stage: "orchestration" },
      { status: 500 }
    );
  }
}
