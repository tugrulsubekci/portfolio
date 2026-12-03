/**
 * Latin text → sound units the Orkhon writer can spell.
 * Turkish is read letter by letter (it is written as spoken). English is spelled, not pronounced:
 * common digraphs are merged first (sh, ch, th, ph, ck, qu), then each letter is read as in Turkish.
 */

export type SourceLanguage = 'tr' | 'en';

/** Sounds the writer understands. `ç` and `ş` keep their Turkish letters; `ŋ` is the ng sound. */
export type Sound =
  | 'a' | 'e' | 'ı' | 'i' | 'o' | 'u' | 'ö' | 'ü'
  | 'b' | 'ç' | 'd' | 'g' | 'k' | 'l' | 'm' | 'n' | 'ŋ' | 'p' | 'r' | 's' | 'ş' | 't' | 'w' | 'y' | 'z';

export interface SoundUnit {
  /** The Latin letters this unit came from (may be '' for the second half of x → ks). */
  source: string;
  sound: Sound;
  /** Set when the letter has no Orkhon rune and the nearest sound is used instead. */
  note?: string;
}

export const BACK_VOWELS = 'aıou';
export const FRONT_VOWELS = 'eiöü';
export const VOWELS = BACK_VOWELS + FRONT_VOWELS;

export const isVowel = (sound: Sound) => VOWELS.includes(sound);

const TURKISH_LETTERS = 'abcçdefgğhıijklmnoöprsştuüvyzqwx';
/** Letters (after folding) the writer reads; everything else is passed through as-is. */
export const WORD_PATTERN = new RegExp(`[${TURKISH_LETTERS}]+`, 'gu');

/** Non-Turkish letters folded to their nearest Turkish spelling before reading. */
const FOLDS: Record<string, string> = {
  ä: 'e', æ: 'ae', å: 'a', ø: 'ö', œ: 'ö', ß: 'ss', ñ: 'ny', ð: 'd', þ: 't', ł: 'l', đ: 'd',
};
const KEEP = new Set([...'çğıöşü']);

/** Turkish-aware lowercasing (İ → i, I → ı), then accents outside Turkish are removed. */
export const normalize = (input: string, language: SourceLanguage): string => {
  const lower = language === 'tr' ? input.toLocaleLowerCase('tr') : input.toLowerCase();
  return [...lower]
    .map((ch) => {
      if (KEEP.has(ch)) return ch;
      if (FOLDS[ch]) return FOLDS[ch];
      return ch.normalize('NFD').replace(/\p{M}/gu, '');
    })
    .join('');
};

/** English letter pairs read as one sound (checked before single letters). */
const ENGLISH_DIGRAPHS: { from: string; sounds: Sound[]; note?: string }[] = [
  { from: 'sh', sounds: ['ş'] },
  { from: 'ch', sounds: ['ç'] },
  { from: 'ck', sounds: ['k'] },
  { from: 'th', sounds: ['t'], note: 'TH has no rune; written as T.' },
  { from: 'ph', sounds: ['p'], note: 'PH (F) has no rune; written as P.' },
  { from: 'qu', sounds: ['k', 'w'], note: 'QU is written as K + the o/u sign (for w).' },
];

/** Letters with no Orkhon rune: the sound used instead, and why. */
const APPROXIMATIONS: Record<string, { sounds: Sound[]; note: string }> = {
  c: { sounds: ['ç'], note: 'C has no rune; written as Ç.' },
  j: { sounds: ['ç'], note: 'J has no rune; written as Ç.' },
  f: { sounds: ['p'], note: 'F has no rune; written as P.' },
  v: { sounds: ['b'], note: 'V has no rune; written as B.' },
  h: { sounds: ['k'], note: 'H has no rune; written as K.' },
  q: { sounds: ['k'], note: 'Q is written as K.' },
  x: { sounds: ['k', 's'], note: 'X is written as K + S.' },
  w: { sounds: ['w'], note: 'W has no rune; written with the o/u sign, which also stood for w.' },
};

const DIRECT: Record<string, Sound> = { ğ: 'g' };

/** Reads one word (already normalized, letters only) into sound units. */
export const readWord = (word: string, language: SourceLanguage): SoundUnit[] => {
  const units: SoundUnit[] = [];
  let i = 0;
  while (i < word.length) {
    if (language === 'en') {
      const digraph = ENGLISH_DIGRAPHS.find((d) => word.startsWith(d.from, i));
      if (digraph) {
        digraph.sounds.forEach((sound, n) => units.push({ source: n === 0 ? digraph.from : '', sound, note: digraph.note }));
        i += digraph.from.length;
        continue;
      }
    }

    const ch = word[i];
    // ng before a consonant or at the end of the word is one sound, ŋ (Tengri, king).
    if (ch === 'n' && word[i + 1] === 'g' && (i + 2 >= word.length || !VOWELS.includes(word[i + 2]))) {
      units.push({ source: 'ng', sound: 'ŋ' });
      i += 2;
      continue;
    }

    const approx = APPROXIMATIONS[ch];
    if (approx) {
      approx.sounds.forEach((sound, n) => units.push({ source: n === 0 ? ch : '', sound, note: approx.note }));
    } else {
      units.push({ source: ch, sound: (DIRECT[ch] ?? ch) as Sound });
    }
    i += 1;
  }
  return units;
};
