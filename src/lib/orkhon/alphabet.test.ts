import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { ALPHABET, letters, WORD_SEPARATOR } from './alphabet';

// The Old Turkic lines of UnicodeData.txt (Unicode 18.0.0), plus U+205A.
const unicodeData = new Map(
  readFileSync(new URL('./__fixtures__/UnicodeData-OldTurkic.txt', import.meta.url), 'utf8')
    .trim()
    .split('\n')
    .map((line) => {
      const [code, name] = line.split(';');
      return [parseInt(code, 16), name] as const;
    }),
);

describe('Orkhon alphabet', () => {
  it.each(letters.map((l) => [l.id, l] as const))('%s matches UnicodeData', (_, letter) => {
    expect(unicodeData.get(letter.codepoint)).toBe(letter.unicodeName);
    expect(letter.char.codePointAt(0)).toBe(letter.codepoint);
  });

  it('uses Orkhon letters only, never Yenisei variants', () => {
    for (const letter of letters) expect(letter.unicodeName).toContain('ORKHON');
  });

  it('has unique code points', () => {
    expect(new Set(letters.map((l) => l.codepoint)).size).toBe(letters.length);
  });

  it('separates words with TWO DOT PUNCTUATION', () => {
    expect(unicodeData.get(WORD_SEPARATOR.codePointAt(0)!)).toBe('TWO DOT PUNCTUATION');
  });

  it('keys each letter by its id', () => {
    for (const [key, letter] of Object.entries(ALPHABET)) expect(letter.id).toBe(key);
  });
});
