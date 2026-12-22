/**
 * Calculate estimated reading time for text content.
 *
 * Standard reading speeds:
 * - Average adult: 200-250 words per minute
 * - Technical content: 150-200 words per minute
 *
 * We use 200 wpm as a conservative estimate for mixed content.
 */

const WORDS_PER_MINUTE = 200;

interface ReadingTimeResult {
  /** Reading time in minutes (rounded up) */
  minutes: number;
  /** Word count */
  words: number;
  /** Formatted string like "5 min read" */
  text: string;
}

/**
 * Calculate reading time from content string.
 * Strips markdown/HTML formatting before counting words.
 */
export function calculateReadingTime(content: string): ReadingTimeResult {
  // Strip markdown/HTML tags
  // Note: Using simple regexes without nested quantifiers to avoid ReDoS
  const plainText = content
    // Remove HTML tags. A tag has a name and ends on its own line; a bare "<" in
    // code or prose is a less-than sign, and must not swallow everything up to
    // the next ">".
    .replace(/<\/?[a-z][^<>\n]*>/gi, "")
    // Remove markdown images: ![alt](url) - handles one level of nested parens
    .replace(/!\[[^\]]*\]\((?:[^)(]+|\([^)(]*\))*\)/g, "")
    // Remove markdown links (keep link text): [text](url)
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    // Remove markdown formatting
    .replace(/[*_~#]/g, "")
    // Remove extra whitespace
    .replace(/\s+/g, " ")
    .trim();

  // Count words
  const words = plainText.split(/\s+/).filter((word) => word.length > 0).length;

  // Calculate minutes (minimum 1 minute)
  const minutes = Math.max(1, Math.ceil(words / WORDS_PER_MINUTE));

  return {
    minutes,
    words,
    text: `${minutes} min read`,
  };
}

export default calculateReadingTime;
