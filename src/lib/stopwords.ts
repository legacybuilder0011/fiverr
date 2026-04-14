// Minimal English stopword set for n-gram filtering in gig titles & descriptions.
// Intentionally excludes tokens that often carry meaning in gig copy (e.g. "design", "best").
export const STOPWORDS: ReadonlySet<string> = new Set([
  "a", "an", "the", "and", "or", "but", "if", "then", "else", "so", "as", "of",
  "at", "by", "for", "from", "in", "into", "on", "onto", "over", "to", "up",
  "with", "without", "within", "is", "am", "are", "was", "were", "be", "been",
  "being", "have", "has", "had", "do", "does", "did", "doing", "done", "i",
  "you", "he", "she", "it", "we", "they", "me", "him", "her", "us", "them",
  "my", "your", "his", "its", "our", "their", "this", "that", "these", "those",
  "will", "would", "shall", "should", "can", "could", "may", "might", "must",
  "not", "no", "yes", "just", "any", "some", "all", "each", "every", "own",
  "such", "than", "too", "very", "also", "here", "there", "when", "where",
  "why", "how", "what", "which", "who", "whom", "about", "after", "before",
  "again", "further", "more", "most", "other", "out", "off", "down", "between",
  "s", "t", "re", "ve", "ll", "d", "m",
]);

export function isStopword(tok: string): boolean {
  return STOPWORDS.has(tok);
}
