import { describe, expect, it } from 'vitest';
import { transliterate } from './transliterate';

const historical = (input: string) => transliterate(input, { historical: true }).text;
const full = (input: string) => transliterate(input).text;
const english = (input: string) => transliterate(input, { language: 'en' }).text;

describe('historical spelling matches the inscriptions', () => {
  // Runic forms as cited on Wikipedia (Tengri, Kul Tigin, Bilge Qaghan, Tonyukuk) from the Orkhon inscriptions.
  it.each([
    ['Tengri', '𐱅𐰭𐰼𐰃'],
    ['Kül Tigin', '𐰚𐰇𐰠⁚𐱅𐰃𐰏𐰤'],
    ['Bilge Kağan', '𐰋𐰃𐰠𐰏𐰀⁚𐰴𐰍𐰣'],
    ['Tonyukuk', '𐱃𐰆𐰪𐰸𐰸'],
    ['bodun', '𐰉𐰆𐰑𐰣'],
    ['Tabgaç', '𐱃𐰉𐰍𐰲'],
    ['erti', '𐰼𐱅𐰃'],
    ['ben', '𐰋𐰤'],
    ['Tarkan', '𐱃𐰺𐰴𐰣'],
    ['Yargan', '𐰖𐰺𐰍𐰣'],
    ['Türk', '𐱅𐰇𐰼𐰜'],
    ['Türk bodun', '𐱅𐰇𐰼𐰜⁚𐰉𐰆𐰑𐰣'],
    ['apa', '𐰯𐰀'],
    ['adak', '𐰑𐰴'],
    ['İnançu', '𐰃𐰤𐰨𐰆'],
  ])('%s → %s', (input, runes) => {
    expect(historical(input)).toBe(runes);
  });

  it('can join words without a separator, as on the Kül Tigin stele', () => {
    expect(transliterate('Kül Tigin', { historical: true, separator: '' }).text).toBe('𐰚𐰇𐰠𐱅𐰃𐰏𐰤');
  });

  it('writes Toğrıl, the historical form of the name, with five runes', () => {
    expect(historical('Toğrıl')).toBe('𐱃𐰆𐰍𐰺𐰞');
  });
});

describe('full spelling writes every vowel', () => {
  it.each([
    ['Tuğrul', '𐱃𐰆𐰍𐰺𐰆𐰞'],
    ['Bilge', '𐰋𐰃𐰠𐰏𐰀'],
    ['Tengri', '𐱅𐰀𐰭𐰼𐰃'],
    ['Kemal', '𐰚𐰀𐰢𐰀𐰞'],
    ['Kırgız', '𐰶𐰃𐰺𐰍𐰃𐰔'],
    ['kutlu', '𐰸𐰆𐱃𐰞𐰆'],
    ['Göktürk', '𐰏𐰇𐰜𐱅𐰇𐰼𐰜'],
  ])('%s → %s', (input, runes) => {
    expect(full(input)).toBe(runes);
  });

  it('uses no ligatures', () => {
    expect(full('Altay')).toBe('𐰀𐰞𐱃𐰀𐰖');
    expect(historical('Altay')).toBe('𐰡𐰖');
  });
});

describe('Turkish input', () => {
  it('lowercases the Turkish way: İ is i, I is ı', () => {
    expect(full('İ')).toBe('𐰃');
    expect(full('I')).toBe('𐰃');
    expect(full('IŞIK')).toBe(full('ışık'));
    expect(transliterate('IŞIK').words[0].source).toBe('ışık');
  });

  it('keeps sh as two letters in Turkish (İshak is not İşak)', () => {
    expect(full('İshak')).toBe('𐰃𐰾𐰴𐰀𐰴');
  });

  it('reads consonants by syllable in modern spelling, by the vowel before in historical', () => {
    // is-hak: the h opens a back syllable. The inscriptions mark the preceding vowel instead.
    expect(full('İshak')).toBe('𐰃𐰾𐰴𐰀𐰴');
    expect(historical('İshak')).toBe('𐰃𐰾𐰚𐰴');
  });

  it('writes ng as ŋ only before a consonant or at the end', () => {
    expect(full('Sungur')).toBe('𐰽𐰆𐰣𐰍𐰆𐰺');
    expect(full('dengiz')).toBe('𐰓𐰀𐰤𐰏𐰃𐰔');
    expect(full('tang')).toBe('𐱃𐰀𐰭');
  });

  it('writes every letter of the Turkish alphabet, approximating the ones with no rune', () => {
    const alphabet = 'abcçdefgğhıijklmnoöprsştuüvyz';
    for (const ch of alphabet) {
      const [token] = transliterate(ch).words[0].tokens;
      expect(token.letters.length, ch).toBeGreaterThan(0);
      if (token.status === 'approx') expect(token.note, ch).toBeTruthy();
    }
    const approx = [...alphabet].filter((ch) => transliterate(ch).words[0].tokens[0].status === 'approx');
    expect(approx.join('')).toBe('cfhjv');
  });
});

describe('English input', () => {
  it.each([
    ['Shah', '𐱁𐰀𐰴'],
    ['Christopher', '𐰲𐰼𐰃𐰾𐱃𐰆𐰯𐰀𐰼'],
    ['Quinn', '𐰚𐰆𐰃𐰤𐰤'],
    ['Max', '𐰢𐰀𐰴𐰽'],
    ['Hello world', '𐰚𐰀𐰠𐰞𐰆⁚𐰆𐰆𐰺𐰞𐰑'],
  ])('%s → %s', (input, runes) => {
    expect(english(input)).toBe(runes);
  });

  it('writes every Latin letter a–z', () => {
    for (const ch of 'abcdefghijklmnopqrstuvwxyz') {
      expect(transliterate(ch, { language: 'en' }).text, ch).not.toBe('');
    }
  });

  it('explains approximations', () => {
    const [x] = transliterate('x', { language: 'en' }).words[0].tokens;
    expect(x).toMatchObject({ source: 'x', status: 'approx', note: 'X is written as K + S.' });
    expect(x.letters.map((l) => l.id)).toEqual(['AQ', 'S1']);
  });

  it('folds foreign accents', () => {
    expect(english('café')).toBe(english('cafe'));
    expect(english('Straße')).toBe(english('strasse'));
  });
});

describe('text handling', () => {
  it('returns nothing for empty or blank input', () => {
    expect(transliterate('')).toEqual({ text: '', words: [] });
    expect(transliterate('   ').text).toBe('');
  });

  it('passes digits and punctuation through and collapses spaces', () => {
    expect(full('Türk,  2024!')).toBe('𐱅𐰇𐰼𐰜,⁚2024!');
  });

  it('marks unwritten vowels as omitted', () => {
    const tokens = transliterate('Tengri', { historical: true }).words[0].tokens;
    expect(tokens.map((t) => [t.source, t.status])).toEqual([
      ['t', 'exact'],
      ['e', 'omitted'],
      ['ng', 'exact'],
      ['r', 'exact'],
      ['i', 'exact'],
    ]);
  });
});
