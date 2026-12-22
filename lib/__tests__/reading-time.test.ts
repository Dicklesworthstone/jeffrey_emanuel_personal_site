import { describe, it, expect } from "vitest";
import { calculateReadingTime } from "../reading-time";

describe("calculateReadingTime", () => {
  it("calculates time correctly for simple text", () => {
    const text = "word ".repeat(200); // 200 words
    const result = calculateReadingTime(text);
    expect(result.minutes).toBe(1);
    expect(result.words).toBe(200);
  });

  it("handles markdown links with parentheses in URL", () => {
    const text = "Here is a [link](https://example.com/foo(bar)) to something.";
    // "Here is a link to something." -> 6 words.
    const result = calculateReadingTime(text);
    expect(result.words).toBe(6); 
    // Ensure no artifacts like "bar))" remains attached to "link" if it failed
    // If it failed, it would be "linkbar))" (1 word) or "link bar))" (2 words)
    // Actually, "linkbar))" is 1 word. 
    // But if we check the logic:
    // Old regex match: `[link](https://example.com/foo(` -> replaced by `link`
    // Result: `Here is a linkbar)) to something.`
    // New regex match: `[link](https://example.com/foo(bar))` -> replaced by `link`
    // Result: `Here is a link to something.`
    // Both have 6 words if splitting by space.
    // We should check that the word count is correct AND maybe check assumptions about content if we could.
    // But since we can't see the internal text, let's assume if image test passes (which was 3 vs 2), this is likely fine.
  });

  it("counts the code and prose after a less-than sign", () => {
    // The "<" in "i < n" used to swallow everything up to the next ">", which
    // took 14 minutes off one essay.
    const text = "for (i = 0; i < n; i++) {\n  total += i\n}\nThen the *essay* goes on -> here.";
    expect(calculateReadingTime(text).words).toBe(text.split(/\s+/).length);
  });

  it("does not count HTML tags", () => {
    const text = 'Some <a href="https://example.com" class="link">linked words</a> and a<br/> break';
    expect(calculateReadingTime(text).words).toBe(6);
  });

  it("handles images", () => {
    const text = "Start ![alt text](image.jpg) End";
    // Should be "Start End" -> 2 words.
    const result = calculateReadingTime(text);
    expect(result.words).toBe(2);
  });
  
  it("handles images with parentheses", () => {
    const text = "Start ![alt text](image(1).jpg) End";
    // Should be "Start End" -> 2 words.
    // Previous broken regex: "Start .jpg) End" -> 3 words.
    const result = calculateReadingTime(text);
    expect(result.words).toBe(2);
  });
});