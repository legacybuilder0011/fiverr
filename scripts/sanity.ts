// Tiny sanity test for pure helpers. Run with:
//   ENCRYPTION_KEY=test-encryption-key-123456 npx tsx scripts/sanity.ts
//
// This is NOT a unit-test framework — just a smoke check.

import { strict as assert } from "node:assert";

import { analyzeGigPatterns } from "../src/lib/analyze-patterns";
import { decrypt, encrypt } from "../src/lib/crypto";
import { filterQualityGigs } from "../src/lib/filter-gigs";
import type { RawGig } from "../src/lib/types";

// ---- crypto round trip ----
{
  const plain = "apify_api_abc123XYZsecretvalue";
  const parts = encrypt(plain);
  assert.notEqual(parts.ciphertext, plain);
  assert.equal(decrypt(parts), plain);
  console.log("✓ crypto round-trip ok");
}

// ---- filter-gigs ----
const fixture: RawGig[] = [
  g({ sellerLevel: "level_one_seller", reviewCount: 5 }),
  g({ sellerLevel: "LEVEL TWO SELLER", reviewCount: 1 }),
  g({ sellerLevel: "Top Rated Seller", reviewCount: 100 }),
  g({ sellerLevel: "new_seller", reviewCount: 120 }), // keep
  g({ sellerLevel: "new_seller", reviewCount: 10 }),  // drop
  g({ sellerLevel: "unknown", reviewCount: 999 }),    // drop
];

const filtered = filterQualityGigs(fixture);
assert.equal(filtered.length, 4, `expected 4 quality gigs, got ${filtered.length}`);
console.log(`✓ filterQualityGigs kept ${filtered.length}/${fixture.length}`);

// ---- analyze-patterns ----
const richFixture: RawGig[] = [
  g({
    title: "I will design a modern minimalist logo for your brand",
    tags: ["logo design", "minimalist logo", "modern branding"],
    description:
      "Get a modern minimalist logo for your brand. High quality, fast delivery, unlimited revisions.",
    price: 25,
  }),
  g({
    title: "I will create a professional modern logo design for you",
    tags: ["logo design", "professional logo", "brand identity"],
    description:
      "Professional modern logo design service. Fast delivery, unlimited revisions, high quality.",
    price: 35,
  }),
  g({
    title: "I will craft a stunning modern logo with brand guidelines",
    tags: ["logo design", "brand guidelines", "modern branding"],
    description:
      "Stunning modern logo with complete brand guidelines. Premium quality service.",
    price: 75,
  }),
  g({
    title: "I will design a premium logo for startups and entrepreneurs",
    tags: ["logo design", "premium logo", "startup branding"],
    description:
      "Premium logo design tailored for startups. Fast delivery and unlimited revisions included.",
    price: 50,
  }),
  g({
    title: "I will create a unique professional logo design in 24 hours",
    tags: ["logo design", "fast delivery", "professional logo"],
    description:
      "Unique professional logo design delivered in 24 hours. Premium quality, unlimited revisions.",
    price: 40,
  }),
];

const patterns = analyzeGigPatterns(richFixture, "logo design");
assert.equal(patterns.sampleSize, 5);
assert(patterns.commonTags.some((t) => t.tag === "logo design"));
assert(patterns.powerWords.some((p) => p.word === "modern"));
assert(patterns.powerWords.some((p) => p.word === "professional"));
assert(patterns.priceStats.median > 0);
assert(patterns.titleNgrams.length > 0);
assert(patterns.summary.length > 20);
console.log("✓ analyzeGigPatterns ok");
console.log("  summary:", patterns.summary);
console.log(
  "  top 2-grams:",
  patterns.titleNgrams
    .filter((n) => n.n === 2)
    .slice(0, 5)
    .map((n) => `${n.ngram}×${n.count}`)
    .join(", ")
);
console.log(
  "  power words:",
  patterns.powerWords.map((p) => `${p.word}×${p.count}`).join(", ")
);

console.log("\nAll sanity checks passed.");

function g(over: Partial<RawGig> = {}): RawGig {
  return {
    gigId: Math.random().toString(36).slice(2),
    title: "I will do something",
    sellerName: "someone",
    sellerLevel: "level_one_seller",
    rating: 4.9,
    reviewCount: 10,
    price: 20,
    currency: "USD",
    tags: [],
    description: "",
    thumbnailUrl: undefined,
    url: "",
    ...over,
  };
}
