import type { RawGig } from "./types";

// Keep Level 1, Level 2, Top Rated sellers — plus new sellers that
// already have real traction (>= 50 reviews).
const QUALITY_LEVELS = new Set([
  "leveloneseller",
  "levelone",
  "level1seller",
  "level1",
  "leveltwoseller",
  "leveltwo",
  "level2seller",
  "level2",
  "toprated",
  "topratedseller",
]);

const NEW_SELLER_TOKENS = new Set(["newseller", "new", "noleveel", "nolevel"]);

const NEW_SELLER_REVIEW_THRESHOLD = 50;

function normalizeLevel(raw: string): string {
  return raw.toLowerCase().replace(/[\s_\-]+/g, "");
}

export function filterQualityGigs(gigs: RawGig[]): RawGig[] {
  return gigs.filter((g) => {
    const norm = normalizeLevel(g.sellerLevel ?? "");
    if (QUALITY_LEVELS.has(norm)) return true;
    if (
      NEW_SELLER_TOKENS.has(norm) &&
      (g.reviewCount ?? 0) >= NEW_SELLER_REVIEW_THRESHOLD
    ) {
      return true;
    }
    return false;
  });
}
