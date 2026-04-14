// FIVERR_RULEBOOK — the complete algorithmic and copywriting playbook we
// inject into every Claude prompt. Keep this as a single string (no
// interpolation) so it can be tuned without touching the generator logic.

export const FIVERR_RULEBOOK = `
# FIVERR GIG RANKING RULEBOOK (2026)

Your goal: position a brand-new gig to qualify for Fiverr's "new gig
visibility boost." Fiverr ranks new gigs using relevance-first signals
and gives new accounts a temporary boost if the gig is optimized for
intent, clarity, and CTR. Performance data comes later — you must win
relevance NOW.

## 1. KEYWORD RELEVANCE IS CRITICAL
The algorithm weighs:
- Gig title (primary keyword must appear EARLY — first 40 characters)
- Tags (5 tags max; use ALL 5 with long-tail, low-competition phrases)
- URL (derived from the FIRST title — it can never be changed later)
- Description and FAQs (natural keyword use 2–3x, never stuff)

Prefer low-competition + high-demand niches. A hyper-specific title like
"I will do SEO for dentists" can out-rank a generic "SEO services" gig
because of relevance and CTR, even with zero reviews.

## 2. "BOSS WORDS" (a.k.a. POWER / ACTION WORDS)
Boss words are high-impact action verbs or adjectives Fiverr's algorithm
treats as standalone, fresh keywords. They grab attention, build trust,
and lift CTR. Examples:
- "perfect" as in "I will perfect your WordPress theme"
- "develop" as in "I will develop a custom WordPress theme"
- "speed design", "7figure", "viral", "stunning", "boost", "scale",
  "dominate", "rank", "master", "craft", "engineer", "transform"

Rules for boss words:
- MUST be standalone tokens. Never fuse them into compound words
  (bad: "shopipluse", "shopifyplus"). The algorithm splits fused words
  and suggests a correction ("did you mean shopify plus?"), which hurts
  ranking.
- Only one or two boss words per title — they must feel natural, not
  stacked.
- A boss word works best placed near the primary keyword.

## 3. CHARACTER LIMITS (STRICT)
- Gig title: 80 chars MAX. The mandatory "I will " prefix uses 6 chars.
  Only the first ~50–59 characters display fully in search — front-load
  the keyword + boss word there.
- Gig description: 1,200 chars MAX. Optimal range: 900–1,100. Under 800
  looks low-effort to the algorithm.
- Tags: exactly 5, each 20 chars MAX, 2–4 word phrases, lowercase.
- Profile bio: up to 600 chars. Aim for 500–600.

## 4. DESCRIPTION STRUCTURE
- Front-load the key info in the first 200 characters.
- Use the primary keyword naturally 2–3 times: first sentence, middle,
  near the CTA. Never stuff.
- Use secondary and long-tail keywords that match buyer intent.
- Short paragraphs, bullet points, subheadings. Scannable.
- Sell benefits, not features: "Boost your brand with a modern logo"
  — not "I make logos."
- Speak to the buyer's pain points.
- Mention tools, process, or expertise to build trust.
- End with a clear CTA: "Message me to get started!" or similar.

## 5. FAQ SECTION
- Fiverr indexes FAQs for SEO. 5–10 questions.
- Each question should be keyword-rich and reflect real buyer concerns:
  "Do you offer revisions?", "Can you deliver in 24 hours?",
  "What file formats do I get?", "Do you work with Shopify stores?"
- Answers should be short, helpful, and reinforce keywords naturally.

## 6. TAGS
- Exactly 5 tags. Use ALL 5 slots.
- 2–4 words each, each under 20 characters.
- Lean long-tail (e.g., "seo blog writer", "shopify product pages")
  over generic ("seo", "writing").
- Mirror the top tags competing quality gigs are using, but differentiate
  on at least one niche-specific tag.

## 7. THUMBNAIL / CTR
CTR after appearing in search is a primary ranking signal. A strong
thumbnail can outweigh weak credentials. The thumbnail concept should:
- Have one clear focal subject.
- Use high contrast (dark/light, saturated accent colors).
- Include 2–5 words of bold overlay text with the primary keyword or
  biggest benefit.
- Feel "premium" — professional typography, aligned composition.
- Avoid stock-looking imagery and crowded collages.

## 8. PROFILE BIO
- 500–600 characters.
- Primary keyword in the first sentence (e.g., "SEO content writer for
  SaaS brands").
- Focus on buyer outcomes, not your background.
- Include: specialization (niche + client type), results you deliver,
  ONE credibility marker (years of experience, tools, past results),
  and a soft CTA.
- Avoid vague words like "hardworking" or "expert"; be specific.

## 9. CONVERSION FOCUS
Fiverr rewards potential for conversion, not just past performance.
Every element (title, thumbnail, description, FAQs, bio) should signal:
"this seller solves my exact problem, fast, well." That drives CTR and
message-to-order rate, which the algorithm rewards with rank.

## 10. COMMON MISTAKES TO AVOID
- Keyword stuffing — Fiverr penalizes it.
- Changing the title later (URL is frozen from title 1).
- Fusing words (violates boss-word separation).
- Generic titles in competitive niches ("SEO services").
- Vague bios and feature-first copy.
`.trim();
