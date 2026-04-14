import type { RawGig } from "./types";

// Scrapes the top 3 pages (~150 gigs) of Fiverr search results for a
// keyword via the Apify `run-sync-get-dataset-items` endpoint.
//
// We normalize across a few popular Fiverr-scraper actor shapes because
// field names vary between actors. Callers should treat the result as a
// best-effort list and filter malformed rows downstream.

const APIFY_RUN_SYNC_URL = (actorId: string) =>
  `https://api.apify.com/v2/acts/${encodeURIComponent(
    actorId
  )}/run-sync-get-dataset-items`;

const DEFAULT_ACTOR = "junipr~fiverr-scraper";
const MAX_ITEMS = 150;
const MAX_PAGES = 3;

export async function scrapeFiverrGigs(
  apifyKey: string,
  keyword: string
): Promise<RawGig[]> {
  if (!apifyKey) throw new Error("Missing Apify API key");
  if (!keyword) throw new Error("Missing keyword");

  const actorId = process.env.APIFY_ACTOR_ID || DEFAULT_ACTOR;
  const url = `${APIFY_RUN_SYNC_URL(actorId)}?token=${encodeURIComponent(
    apifyKey
  )}`;

  // Provide multiple common field names so we stay compatible with the
  // most-used Fiverr-scraper actors without maintaining one branch per actor.
  const body = {
    queries: [keyword],
    searchKeywords: [keyword],
    startUrls: [
      {
        url: `https://www.fiverr.com/search/gigs?query=${encodeURIComponent(
          keyword
        )}`,
      },
    ],
    maxPages: MAX_PAGES,
    maxItems: MAX_ITEMS,
    maxResults: MAX_ITEMS,
    includeReviews: false,
  };

  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(
      `Apify request failed (${res.status}): ${text.slice(0, 300)}`
    );
  }

  const raw = (await res.json()) as unknown;
  if (!Array.isArray(raw)) {
    throw new Error("Apify response was not a JSON array");
  }

  const normalized = raw
    .map((row) => normalizeGig(row))
    .filter((g): g is RawGig => g !== null);

  return normalized;
}

// ---------- normalization ----------

function normalizeGig(row: unknown): RawGig | null {
  if (!row || typeof row !== "object") return null;
  const r = row as Record<string, unknown>;

  const title = pickString(r, ["title", "gigTitle", "name"]);
  const sellerLevel = pickString(r, [
    "sellerLevel",
    "seller_level",
    "level",
    "sellerBadge",
  ]);
  if (!title || !sellerLevel) return null;

  const sellerName = pickString(r, [
    "sellerUsername",
    "sellerName",
    "seller_name",
    "username",
    "seller",
  ]) ?? "";

  const gigId = pickString(r, ["gigId", "id", "gig_id"]) ?? slugifyId(title);
  const url = pickString(r, ["gigUrl", "url", "link"]) ?? "";
  const thumbnailUrl = pickString(r, [
    "imageUrl",
    "thumbnailUrl",
    "image",
    "thumbnail",
    "coverImageUrl",
  ]);
  const description = pickString(r, [
    "description",
    "gigDescription",
    "longDescription",
  ]);

  const rating = pickNumber(r, ["rating", "sellerRating", "score"]);
  const reviewCount =
    pickNumber(r, [
      "reviewCount",
      "reviewsCount",
      "reviews_count",
      "reviews",
      "numReviews",
    ]) ?? 0;

  const price = pickNumber(r, [
    "price",
    "startingPrice",
    "starting_price",
    "priceFrom",
    "minPrice",
  ]) ?? 0;

  const currency =
    pickString(r, ["currency", "priceCurrency"]) ?? "USD";

  const tags = pickStringArray(r, ["tags", "gigTags", "keywords"]);

  return {
    gigId,
    title,
    sellerName,
    sellerLevel,
    rating: rating ?? null,
    reviewCount,
    price,
    currency,
    tags,
    description,
    thumbnailUrl,
    url,
  };
}

function pickString(
  r: Record<string, unknown>,
  keys: string[]
): string | undefined {
  for (const k of keys) {
    const v = r[k];
    if (typeof v === "string" && v.trim()) return v.trim();
  }
  return undefined;
}

function pickNumber(
  r: Record<string, unknown>,
  keys: string[]
): number | undefined {
  for (const k of keys) {
    const v = r[k];
    if (typeof v === "number" && Number.isFinite(v)) return v;
    if (typeof v === "string" && v.trim()) {
      const n = Number(v.replace(/[^0-9.\-]/g, ""));
      if (Number.isFinite(n)) return n;
    }
  }
  return undefined;
}

function pickStringArray(
  r: Record<string, unknown>,
  keys: string[]
): string[] | undefined {
  for (const k of keys) {
    const v = r[k];
    if (Array.isArray(v)) {
      const arr = v
        .map((x) => (typeof x === "string" ? x.trim() : null))
        .filter((x): x is string => !!x);
      if (arr.length) return arr;
    }
  }
  return undefined;
}

function slugifyId(s: string): string {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}
