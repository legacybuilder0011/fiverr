import Anthropic from "@anthropic-ai/sdk";
import { z } from "zod";

import { FIVERR_RULEBOOK } from "./fiverr-rulebook";
import type { GeneratedGig, GigPatterns } from "./types";

const MODEL = "claude-opus-4-6";
const MAX_TOKENS = 4000;

const generatedGigSchema = z.object({
  title: z
    .string()
    .min(20)
    .max(80)
    .refine((t) => /^I will\s+/i.test(t), {
      message: "title must start with 'I will '",
    }),
  tags: z
    .array(z.string().min(2).max(20))
    .length(5),
  description: z.string().min(800).max(1200),
  faqs: z
    .array(
      z.object({
        question: z.string().min(5).max(160),
        answer: z.string().min(5).max(500),
      })
    )
    .min(5)
    .max(10),
  thumbnailConcept: z.string().min(20).max(800),
  profileBio: z.string().min(300).max(600),
});

let client: Anthropic | null = null;
function getClient(): Anthropic {
  if (client) return client;
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) throw new Error("ANTHROPIC_API_KEY env var is not set");
  client = new Anthropic({ apiKey });
  return client;
}

export async function generateGigAssets(input: {
  keyword: string;
  patterns: GigPatterns;
}): Promise<GeneratedGig> {
  const systemPrompt = buildSystemPrompt();
  const userMessage = buildUserMessage(input.keyword, input.patterns);

  const anthropic = getClient();

  // First attempt.
  let raw = await callClaude(anthropic, systemPrompt, userMessage);
  let parsed = tryParse(raw);
  if (parsed.ok) return parsed.value;

  // Retry once with the validation error appended.
  const retryMessage =
    userMessage +
    `\n\nYour previous response was invalid: ${parsed.error}\n` +
    `Return ONLY the JSON object, no prose, no markdown fences.`;
  raw = await callClaude(anthropic, systemPrompt, retryMessage);
  parsed = tryParse(raw);
  if (parsed.ok) return parsed.value;

  throw new Error(
    `Claude did not return valid gig JSON after retry: ${parsed.error}`
  );
}

// ---------- prompt construction ----------

function buildSystemPrompt(): string {
  return `You are an expert Fiverr SEO and conversion copywriter.

You will be given:
(1) a comprehensive Fiverr ranking rulebook,
(2) pattern analysis from the top quality competitor gigs in the user's niche,
(3) the user's target keyword.

Follow the rulebook STRICTLY. Produce a single JSON object matching the
schema in the user message. Do not output any text outside the JSON.
Do not wrap the JSON in markdown fences.

=== FIVERR RANKING RULEBOOK ===
${FIVERR_RULEBOOK}
=== END RULEBOOK ===`;
}

function buildUserMessage(keyword: string, p: GigPatterns): string {
  const ngramLines = groupNgrams(p).map(
    ([n, list]) =>
      `  ${n}-gram: ${
        list.map((x) => `${x.ngram} (${x.count})`).join(", ") || "(none)"
      }`
  );

  const tagLine =
    p.commonTags
      .slice(0, 15)
      .map((t) => `${t.tag} (${t.count})`)
      .join(", ") || "(none)";

  const phraseLine =
    p.descriptionPhrases
      .map((x) => `${x.phrase} (${x.count})`)
      .join(", ") || "(none)";

  const powerLine =
    p.powerWords.map((x) => `${x.word} (${x.count})`).join(", ") || "(none)";

  const thumbLine =
    p.sampleThumbnails.slice(0, 6).join("\n") || "(none)";

  return `TARGET KEYWORD: ${keyword}

PATTERN ANALYSIS FROM ${p.sampleSize} QUALITY COMPETITOR GIGS:

Top title n-grams:
${ngramLines.join("\n")}

Top tags used by competitors:
${tagLine}

Top description phrases:
${phraseLine}

Power / boss words observed in competitor titles:
${powerLine}

Price distribution (${p.priceStats.currency}):
min=${p.priceStats.min} p25=${p.priceStats.p25} median=${p.priceStats.median} p75=${p.priceStats.p75} max=${p.priceStats.max}

Thumbnail samples (URLs, for visual concept reference only):
${thumbLine}

Your task: generate gig assets for the TARGET KEYWORD. Differentiate from
competitors on at least one long-tail angle. Use a boss/action word near
the primary keyword in the title. Do NOT fuse words (keep boss words as
standalone tokens). Respect every character limit in the rulebook.

Return JSON EXACTLY matching this schema (no extra keys, no markdown):
{
  "title": string,              // <=80 chars, MUST start with "I will ", primary keyword in first 40 chars, include one boss word
  "tags": [string, string, string, string, string],  // exactly 5 tags, each 2-4 words, each <=20 chars, lowercase, long-tail
  "description": string,        // 900-1200 chars, primary keyword 2-3 times, bullet list, ends with CTA
  "faqs": [{ "question": string, "answer": string }, ...],  // 5-10 items, keyword-rich
  "thumbnailConcept": string,   // 1-3 sentences: subject, text overlay, colors, contrast
  "profileBio": string          // 500-600 chars, primary keyword in first sentence, outcomes + credibility + CTA
}`;
}

function groupNgrams(
  p: GigPatterns
): [number, GigPatterns["titleNgrams"]][] {
  const groups = new Map<number, GigPatterns["titleNgrams"]>();
  for (const ng of p.titleNgrams) {
    const arr = groups.get(ng.n) ?? [];
    arr.push(ng);
    groups.set(ng.n, arr);
  }
  return [...groups.entries()].sort((a, b) => a[0] - b[0]);
}

// ---------- Claude call + parsing ----------

async function callClaude(
  anthropic: Anthropic,
  system: string,
  user: string
): Promise<string> {
  const res = await anthropic.messages.create({
    model: MODEL,
    max_tokens: MAX_TOKENS,
    system,
    messages: [{ role: "user", content: user }],
  });

  const textBlock = res.content.find((b) => b.type === "text");
  if (!textBlock || textBlock.type !== "text") {
    throw new Error("Claude response did not contain a text block");
  }
  return textBlock.text;
}

function tryParse(
  raw: string
):
  | { ok: true; value: GeneratedGig }
  | { ok: false; error: string } {
  const jsonText = extractJsonObject(raw);
  if (!jsonText) return { ok: false, error: "no JSON object found in response" };

  let obj: unknown;
  try {
    obj = JSON.parse(jsonText);
  } catch (e) {
    return {
      ok: false,
      error: `JSON.parse failed: ${(e as Error).message}`,
    };
  }

  const result = generatedGigSchema.safeParse(obj);
  if (!result.success) {
    return {
      ok: false,
      error: result.error.issues
        .map((i) => `${i.path.join(".")}: ${i.message}`)
        .join("; "),
    };
  }

  return { ok: true, value: result.data };
}

function extractJsonObject(s: string): string | null {
  // Find the first balanced { ... } block. Tolerant of prose before/after.
  const start = s.indexOf("{");
  if (start < 0) return null;
  let depth = 0;
  let inString = false;
  let escape = false;
  for (let i = start; i < s.length; i++) {
    const ch = s[i];
    if (inString) {
      if (escape) {
        escape = false;
      } else if (ch === "\\") {
        escape = true;
      } else if (ch === '"') {
        inString = false;
      }
      continue;
    }
    if (ch === '"') {
      inString = true;
      continue;
    }
    if (ch === "{") depth++;
    else if (ch === "}") {
      depth--;
      if (depth === 0) return s.slice(start, i + 1);
    }
  }
  return null;
}
