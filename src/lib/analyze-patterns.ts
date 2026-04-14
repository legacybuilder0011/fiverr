import type { GigPatterns, RawGig } from "./types";
import { STOPWORDS } from "./stopwords";

// Canonical list of boss / power words observed on high-CTR Fiverr gigs.
// Multi-word entries are matched as exact substrings in normalized text.
const POWER_WORDS = [
  "professional",
  "premium",
  "expert",
  "modern",
  "unique",
  "creative",
  "fast",
  "guaranteed",
  "minimalist",
  "luxury",
  "custom",
  "best",
  "top",
  "winning",
  "stunning",
  "quality",
  "ultimate",
  "exclusive",
  "master",
  "pro",
  "amazing",
  "powerful",
  "high-converting",
  "viral",
  "stand out",
  "eye-catching",
  "scale",
  "dominate",
  "rank",
  "transform",
  "boost",
  "craft",
  "engineer",
  "perfect",
  "develop",
  "design",
  "build",
] as const;

const TITLE_PREFIX = /^i\s+will\s+/i;

export function analyzeGigPatterns(
  gigs: RawGig[],
  keyword: string
): GigPatterns {
  const sampleSize = gigs.length;

  const titleTokens = gigs.map((g) =>
    tokenize(stripTitlePrefix(g.title))
  );
  const descriptionTokens = gigs
    .map((g) => (g.description ? tokenize(g.description) : null))
    .filter((t): t is string[] => t !== null);

  const titleNgrams = topNgrams(titleTokens, [1, 2, 3, 4], 15);
  const descriptionPhrases = topPhrases(descriptionTokens, [2, 3], 10);

  const commonTags = countTags(gigs, 20);

  const normalizedTitles = gigs.map((g) =>
    stripTitlePrefix(g.title).toLowerCase()
  );
  const powerWords = countPowerWords(normalizedTitles);

  const priceStats = computePriceStats(gigs);

  const sampleThumbnails = gigs
    .slice(0, 10)
    .map((g) => g.thumbnailUrl)
    .filter((u): u is string => !!u);

  const summary = buildSummary({
    keyword,
    sampleSize,
    titleNgrams,
    commonTags,
    powerWords,
    priceStats,
  });

  return {
    sampleSize,
    titleNgrams,
    commonTags,
    descriptionPhrases,
    powerWords,
    priceStats,
    sampleThumbnails,
    summary,
  };
}

// ---------- tokenization ----------

function stripTitlePrefix(s: string): string {
  return s.replace(TITLE_PREFIX, "").trim();
}

function tokenize(s: string): string[] {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .split(" ")
    .filter(Boolean);
}

// ---------- n-gram & phrase counts ----------

function topNgrams(
  docs: string[][],
  ns: (1 | 2 | 3 | 4)[],
  topPerN: number
): GigPatterns["titleNgrams"] {
  const out: GigPatterns["titleNgrams"] = [];
  for (const n of ns) {
    const counts = new Map<string, number>();
    for (const tokens of docs) {
      for (let i = 0; i + n <= tokens.length; i++) {
        const slice = tokens.slice(i, i + n);
        if (n > 1 && slice.every((t) => STOPWORDS.has(t))) continue;
        if (n === 1 && STOPWORDS.has(slice[0])) continue;
        if (slice.some((t) => t.length < 2)) continue;
        const key = slice.join(" ");
        counts.set(key, (counts.get(key) ?? 0) + 1);
      }
    }
    const sorted = [...counts.entries()]
      .filter(([, c]) => c >= 2)
      .sort((a, b) => b[1] - a[1])
      .slice(0, topPerN);
    for (const [ngram, count] of sorted) out.push({ ngram, count, n });
  }
  return out;
}

function topPhrases(
  docs: string[][],
  ns: (2 | 3)[],
  topTotal: number
): GigPatterns["descriptionPhrases"] {
  const counts = new Map<string, number>();
  for (const n of ns) {
    for (const tokens of docs) {
      for (let i = 0; i + n <= tokens.length; i++) {
        const slice = tokens.slice(i, i + n);
        if (slice.every((t) => STOPWORDS.has(t))) continue;
        if (slice.some((t) => t.length < 2)) continue;
        const key = slice.join(" ");
        counts.set(key, (counts.get(key) ?? 0) + 1);
      }
    }
  }
  return [...counts.entries()]
    .filter(([, c]) => c >= 2)
    .sort((a, b) => b[1] - a[1])
    .slice(0, topTotal)
    .map(([phrase, count]) => ({ phrase, count }));
}

// ---------- tags ----------

function countTags(gigs: RawGig[], top: number) {
  const counts = new Map<string, number>();
  for (const g of gigs) {
    const tags = g.tags ?? [];
    for (const t of tags) {
      const norm = t.toLowerCase().trim();
      if (!norm) continue;
      counts.set(norm, (counts.get(norm) ?? 0) + 1);
    }
  }
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, top)
    .map(([tag, count]) => ({ tag, count }));
}

// ---------- power words ----------

function countPowerWords(titles: string[]) {
  const counts = new Map<string, number>();
  for (const word of POWER_WORDS) {
    let n = 0;
    for (const t of titles) {
      if (word.includes(" ")) {
        if (t.includes(word)) n++;
      } else {
        const re = new RegExp(
          `\\b${word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`,
          "i"
        );
        if (re.test(t)) n++;
      }
    }
    if (n > 0) counts.set(word, n);
  }
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([word, count]) => ({ word, count }));
}

// ---------- price stats ----------

function computePriceStats(gigs: RawGig[]): GigPatterns["priceStats"] {
  const prices = gigs
    .map((g) => g.price)
    .filter((p): p is number => typeof p === "number" && p > 0);
  const currency = modalCurrency(gigs);
  if (prices.length === 0) {
    return { min: 0, max: 0, median: 0, p25: 0, p75: 0, currency };
  }
  prices.sort((a, b) => a - b);
  const q = (p: number) => {
    const idx = Math.min(
      prices.length - 1,
      Math.max(0, Math.floor((prices.length - 1) * p))
    );
    return prices[idx];
  };
  return {
    min: prices[0],
    max: prices[prices.length - 1],
    median: q(0.5),
    p25: q(0.25),
    p75: q(0.75),
    currency,
  };
}

function modalCurrency(gigs: RawGig[]): string {
  const counts = new Map<string, number>();
  for (const g of gigs) {
    const c = g.currency || "USD";
    counts.set(c, (counts.get(c) ?? 0) + 1);
  }
  let best = "USD";
  let bestCount = -1;
  for (const [c, n] of counts) {
    if (n > bestCount) {
      best = c;
      bestCount = n;
    }
  }
  return best;
}

// ---------- summary for UI ----------

function buildSummary(opts: {
  keyword: string;
  sampleSize: number;
  titleNgrams: GigPatterns["titleNgrams"];
  commonTags: GigPatterns["commonTags"];
  powerWords: GigPatterns["powerWords"];
  priceStats: GigPatterns["priceStats"];
}): string {
  const topBigrams = opts.titleNgrams
    .filter((n) => n.n === 2)
    .slice(0, 5)
    .map((n) => `${n.ngram} (${n.count})`)
    .join(", ");
  const topTags = opts.commonTags
    .slice(0, 5)
    .map((t) => `${t.tag} (${t.count})`)
    .join(", ");
  const topWords = opts.powerWords
    .slice(0, 5)
    .map((w) => `${w.word} (${w.count})`)
    .join(", ");
  const ps = opts.priceStats;
  return [
    `Analyzed ${opts.sampleSize} quality competitor gigs for "${opts.keyword}".`,
    topBigrams ? `Top title bigrams: ${topBigrams}.` : "",
    topTags ? `Top tags: ${topTags}.` : "",
    topWords ? `Power words in use: ${topWords}.` : "",
    ps.median
      ? `Prices (${ps.currency}): p25=${ps.p25} median=${ps.median} p75=${ps.p75}.`
      : "",
  ]
    .filter(Boolean)
    .join(" ");
}
