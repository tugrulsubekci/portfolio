/**
 * The Orkhon letters of the Old Turkic script (Unicode block U+10C00–U+10C4F) that the writer uses.
 * Yenisei variants are left out on purpose. `unicodeName` is checked against UnicodeData in tests,
 * and `char` is derived from `codepoint`, so the two can never drift apart.
 */

/** Back (thick) vowels: a ı o u. Front (thin) vowels: e i ö ü. */
export type Harmony = 'back' | 'front' | 'neutral';

export type LetterKind = 'vowel' | 'consonant' | 'ligature';

export interface OrkhonLetter {
  /** Stable id, e.g. `T1` (back t) or `T2` (front t). */
  id: string;
  codepoint: number;
  char: string;
  unicodeName: string;
  /** Scholarly transliteration, e.g. "t¹", "oq / uq". */
  value: string;
  harmony: Harmony;
  kind: LetterKind;
  /** Plain-English description for the breakdown table. */
  description: string;
}

const letter = (
  id: string,
  codepoint: number,
  unicodeName: string,
  value: string,
  harmony: Harmony,
  kind: LetterKind,
  description: string,
): OrkhonLetter => ({ id, codepoint, char: String.fromCodePoint(codepoint), unicodeName, value, harmony, kind, description });

export const ALPHABET = {
  // Vowels: four signs for eight vowels.
  A: letter('A', 0x10c00, 'OLD TURKIC LETTER ORKHON A', 'a / e', 'neutral', 'vowel', 'a or e'),
  I: letter('I', 0x10c03, 'OLD TURKIC LETTER ORKHON I', 'ı / i', 'neutral', 'vowel', 'ı or i'),
  O: letter('O', 0x10c06, 'OLD TURKIC LETTER ORKHON O', 'o / u', 'back', 'vowel', 'o or u'),
  OE: letter('OE', 0x10c07, 'OLD TURKIC LETTER ORKHON OE', 'ö / ü', 'front', 'vowel', 'ö or ü'),

  // Consonants with a back (¹) and a front (²) form.
  B1: letter('B1', 0x10c09, 'OLD TURKIC LETTER ORKHON AB', 'b¹', 'back', 'consonant', 'b, with back vowels'),
  B2: letter('B2', 0x10c0b, 'OLD TURKIC LETTER ORKHON AEB', 'b²', 'front', 'consonant', 'b, with front vowels'),
  D1: letter('D1', 0x10c11, 'OLD TURKIC LETTER ORKHON AD', 'd¹', 'back', 'consonant', 'd, with back vowels'),
  D2: letter('D2', 0x10c13, 'OLD TURKIC LETTER ORKHON AED', 'd²', 'front', 'consonant', 'd, with front vowels'),
  G1: letter('G1', 0x10c0d, 'OLD TURKIC LETTER ORKHON AG', 'γ¹', 'back', 'consonant', 'g or ğ, with back vowels'),
  G2: letter('G2', 0x10c0f, 'OLD TURKIC LETTER ORKHON AEG', 'g²', 'front', 'consonant', 'g or ğ, with front vowels'),
  Y1: letter('Y1', 0x10c16, 'OLD TURKIC LETTER ORKHON AY', 'y¹', 'back', 'consonant', 'y, with back vowels'),
  Y2: letter('Y2', 0x10c18, 'OLD TURKIC LETTER ORKHON AEY', 'y²', 'front', 'consonant', 'y, with front vowels'),
  L1: letter('L1', 0x10c1e, 'OLD TURKIC LETTER ORKHON AL', 'l¹', 'back', 'consonant', 'l, with back vowels'),
  L2: letter('L2', 0x10c20, 'OLD TURKIC LETTER ORKHON AEL', 'l²', 'front', 'consonant', 'l, with front vowels'),
  N1: letter('N1', 0x10c23, 'OLD TURKIC LETTER ORKHON AN', 'n¹', 'back', 'consonant', 'n, with back vowels'),
  N2: letter('N2', 0x10c24, 'OLD TURKIC LETTER ORKHON AEN', 'n²', 'front', 'consonant', 'n, with front vowels'),
  R1: letter('R1', 0x10c3a, 'OLD TURKIC LETTER ORKHON AR', 'r¹', 'back', 'consonant', 'r, with back vowels'),
  R2: letter('R2', 0x10c3c, 'OLD TURKIC LETTER ORKHON AER', 'r²', 'front', 'consonant', 'r, with front vowels'),
  S1: letter('S1', 0x10c3d, 'OLD TURKIC LETTER ORKHON AS', 's¹', 'back', 'consonant', 's, with back vowels'),
  S2: letter('S2', 0x10c3e, 'OLD TURKIC LETTER ORKHON AES', 's²', 'front', 'consonant', 's, with front vowels'),
  T1: letter('T1', 0x10c43, 'OLD TURKIC LETTER ORKHON AT', 't¹', 'back', 'consonant', 't, with back vowels'),
  T2: letter('T2', 0x10c45, 'OLD TURKIC LETTER ORKHON AET', 't²', 'front', 'consonant', 't, with front vowels'),

  // k: five signs that also say which vowel it sits with.
  AQ: letter('AQ', 0x10c34, 'OLD TURKIC LETTER ORKHON AQ', 'q', 'back', 'consonant', 'k, with a'),
  IQ: letter('IQ', 0x10c36, 'OLD TURKIC LETTER ORKHON IQ', 'ıq', 'back', 'consonant', 'k, with ı'),
  OQ: letter('OQ', 0x10c38, 'OLD TURKIC LETTER ORKHON OQ', 'oq / uq', 'back', 'consonant', 'k, with o or u'),
  EK: letter('EK', 0x10c1a, 'OLD TURKIC LETTER ORKHON AEK', 'k', 'front', 'consonant', 'k, with e or i'),
  OEK: letter('OEK', 0x10c1c, 'OLD TURKIC LETTER ORKHON OEK', 'ök / ük', 'front', 'consonant', 'k, after ö or ü'),

  // Consonants used with every vowel.
  C: letter('C', 0x10c32, 'OLD TURKIC LETTER ORKHON EC', 'č', 'neutral', 'consonant', 'ç'),
  M: letter('M', 0x10c22, 'OLD TURKIC LETTER ORKHON EM', 'm', 'neutral', 'consonant', 'm'),
  P: letter('P', 0x10c2f, 'OLD TURKIC LETTER ORKHON EP', 'p', 'neutral', 'consonant', 'p'),
  SH: letter('SH', 0x10c41, 'OLD TURKIC LETTER ORKHON ESH', 'š', 'neutral', 'consonant', 'ş'),
  Z: letter('Z', 0x10c14, 'OLD TURKIC LETTER ORKHON EZ', 'z', 'neutral', 'consonant', 'z'),
  NG: letter('NG', 0x10c2d, 'OLD TURKIC LETTER ORKHON ENG', 'ŋ', 'neutral', 'consonant', 'ng (as in Tengri)'),

  // Ligatures: one sign for two sounds. Used in historical spelling only.
  NT: letter('NT', 0x10c26, 'OLD TURKIC LETTER ORKHON ENT', 'nt / nd', 'neutral', 'ligature', 'nt or nd'),
  NC: letter('NC', 0x10c28, 'OLD TURKIC LETTER ORKHON ENC', 'nč', 'neutral', 'ligature', 'nç'),
  NY: letter('NY', 0x10c2a, 'OLD TURKIC LETTER ORKHON ENY', 'ñ / ny', 'neutral', 'ligature', 'ny'),
  LT: letter('LT', 0x10c21, 'OLD TURKIC LETTER ORKHON ELT', 'lt / ld', 'neutral', 'ligature', 'lt or ld'),
} as const satisfies Record<string, OrkhonLetter>;

export type LetterId = keyof typeof ALPHABET;

/** U+205A TWO DOT PUNCTUATION: the word separator of the inscriptions (Unicode Core Spec §14.8). */
export const WORD_SEPARATOR = '⁚';

export const letters: OrkhonLetter[] = Object.values(ALPHABET);
