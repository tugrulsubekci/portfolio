import { ALPHABET, type LetterId, type OrkhonLetter, WORD_SEPARATOR } from './alphabet';
import {
  BACK_VOWELS,
  isVowel,
  normalize,
  readWord,
  type Sound,
  type SoundUnit,
  type SourceLanguage,
  WORD_PATTERN,
} from './latin';

export interface TransliterateOptions {
  /**
   * Spell like the 8th-century inscriptions: a/e only at the end of a word, other vowels only in the
   * first syllable or at the end, and nt/nd, nç, ny and lt/ld as ligatures. Off: every vowel is written.
   */
  historical?: boolean;
  /** How the Latin text is read: Turkish (default) letter by letter, English with digraphs. */
  language?: SourceLanguage;
  /** Placed between words. Defaults to the two-dot word separator. */
  separator?: string;
}

export type TokenStatus = 'exact' | 'approx' | 'omitted';

export interface RuneToken {
  /** The Latin letters this token stands for. */
  source: string;
  /** Runes written for it: usually one, none for an unwritten vowel, two for x (k + s). */
  letters: OrkhonLetter[];
  status: TokenStatus;
  note?: string;
}

export interface WordResult {
  source: string;
  runes: string;
  tokens: RuneToken[];
}

export interface TransliterationResult {
  /** Runes in logical (reading) order; display with dir="rtl". */
  text: string;
  words: WordResult[];
}

const HARMONY_PAIRS: Partial<Record<Sound, [LetterId, LetterId]>> = {
  b: ['B1', 'B2'],
  d: ['D1', 'D2'],
  g: ['G1', 'G2'],
  y: ['Y1', 'Y2'],
  l: ['L1', 'L2'],
  n: ['N1', 'N2'],
  r: ['R1', 'R2'],
  s: ['S1', 'S2'],
  t: ['T1', 'T2'],
};

const NEUTRAL: Partial<Record<Sound, LetterId>> = { ç: 'C', m: 'M', p: 'P', ş: 'SH', z: 'Z', ŋ: 'NG', w: 'O' };

const LIGATURES: { first: Sound; second: Sound[]; id: LetterId }[] = [
  { first: 'n', second: ['t', 'd'], id: 'NT' },
  { first: 'n', second: ['ç'], id: 'NC' },
  { first: 'n', second: ['y'], id: 'NY' },
  { first: 'l', second: ['t', 'd'], id: 'LT' },
];

const vowelLetter = (sound: Sound): LetterId => {
  if (sound === 'a' || sound === 'e') return 'A';
  if (sound === 'ı' || sound === 'i') return 'I';
  if (sound === 'o' || sound === 'u') return 'O';
  return 'OE';
};

/** Nearest vowel before and after a position in the word. */
const neighbourVowels = (units: SoundUnit[], index: number) => {
  const before = units.slice(0, index).reverse().find((u) => isVowel(u.sound))?.sound;
  const after = units.slice(index + 1).find((u) => isVowel(u.sound))?.sound;
  return { before, after };
};

/**
 * The vowel a consonant is written with. The inscriptions mark the vowel before a consonant
 * (İnançu 𐰃𐰤𐰨𐰆: the n after i is front), so historical spelling follows that rule. Modern spelling
 * reads by syllable: a consonant that opens a syllable takes the vowel after it (İs-hak, not İs-hek).
 * Native words keep one harmony, so the two only differ for loanwords and names.
 */
const consonantLetter = (units: SoundUnit[], index: number, historical: boolean): LetterId => {
  const { sound } = units[index];
  const { before, after } = neighbourVowels(units, index);
  const next = units[index + 1];
  const onset = !historical && next !== undefined && isVowel(next.sound);
  const vowel = onset ? next.sound : (before ?? after);
  const back = vowel === undefined || BACK_VOWELS.includes(vowel);

  if (sound === 'k') {
    if (back) {
      if (vowel === 'ı') return 'IQ';
      if (vowel === 'o' || vowel === 'u') return 'OQ';
      return 'AQ';
    }
    // ök/ük marks a k after ö or ü (Türk 𐱅𐰇𐰼𐰜); before them the plain front k is used (Kül 𐰚𐰇𐰠).
    return !onset && (before === 'ö' || before === 'ü') ? 'OEK' : 'EK';
  }
  const pair = HARMONY_PAIRS[sound];
  if (pair) return back ? pair[0] : pair[1];
  const neutral = NEUTRAL[sound];
  if (neutral) return neutral;
  throw new Error(`No Orkhon letter for sound "${sound}"`);
};

const writeWord = (word: string, historical: boolean, language: SourceLanguage): WordResult => {
  const units = readWord(word, language);
  const firstVowel = units.findIndex((u) => isVowel(u.sound));
  const last = units.length - 1;
  const tokens: RuneToken[] = [];

  for (let i = 0; i < units.length; i++) {
    const unit = units[i];
    const next = units[i + 1];

    // The second sound of x (k + s) belongs to the token before it.
    if (unit.source === '' && tokens.length) {
      tokens[tokens.length - 1].letters.push(ALPHABET[consonantLetter(units, i, historical)]);
      continue;
    }

    if (historical && next && !unit.note && !next.note) {
      const ligature = LIGATURES.find((l) => l.first === unit.sound && l.second.includes(next.sound));
      if (ligature) {
        tokens.push({ source: unit.source + next.source, letters: [ALPHABET[ligature.id]], status: 'exact' });
        i += 1;
        continue;
      }
    }

    if (isVowel(unit.sound)) {
      const isAE = unit.sound === 'a' || unit.sound === 'e';
      const written = !historical || i === last || (i === firstVowel && !isAE);
      tokens.push(
        written
          ? { source: unit.source, letters: [ALPHABET[vowelLetter(unit.sound)]], status: 'exact' }
          : { source: unit.source, letters: [], status: 'omitted', note: 'Not written in historical spelling.' },
      );
      continue;
    }

    tokens.push({
      source: unit.source,
      letters: [ALPHABET[consonantLetter(units, i, historical)]],
      status: unit.note ? 'approx' : 'exact',
      note: unit.note,
    });
  }

  const runes = tokens.flatMap((t) => t.letters.map((l) => l.char)).join('');
  return { source: word, runes, tokens };
};

/** Writes Latin (Turkish or English) text in Orkhon runes. Digits and punctuation pass through. */
export const transliterate = (input: string, options: TransliterateOptions = {}): TransliterationResult => {
  const historical = options.historical ?? false;
  const language = options.language ?? 'tr';
  const separator = options.separator ?? WORD_SEPARATOR;
  const text = normalize(input, language);

  const words: WordResult[] = [];
  const parts: string[] = [];
  let gap = false;

  const push = (part: string) => {
    if (gap && parts.length) parts.push(separator);
    gap = false;
    parts.push(part);
  };
  const pushRaw = (raw: string) => {
    for (const chunk of raw.split(/(\s+)/u)) {
      if (/^\s+$/u.test(chunk)) gap = true;
      else if (chunk) push(chunk);
    }
  };

  let cursor = 0;
  for (const match of text.matchAll(WORD_PATTERN)) {
    pushRaw(text.slice(cursor, match.index));
    const word = writeWord(match[0], historical, language);
    words.push(word);
    push(word.runes);
    cursor = match.index + match[0].length;
  }
  pushRaw(text.slice(cursor));

  return { text: parts.join(''), words };
};
