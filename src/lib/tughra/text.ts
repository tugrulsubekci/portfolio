import { type LetterId, type SourceLanguage, transliterate } from '@/lib/orkhon';
import { drawTughra, MOTTO_BENGU, type TughraOptions } from './draw';

export interface TughraTextOptions extends Partial<Omit<TughraOptions, 'motto' | 'mahlas'>> {
  historical?: boolean;
  language?: SourceLanguage;
  /** Write "bengü" in the loop (default true). */
  motto?: boolean;
  /** A mahlas in Latin letters, spelled like the name and written small at the upper right. */
  mahlas?: string;
}

/** The letters of each word of `text`, in reading order, as the Orkhon writer spells them. */
export function nameToWords(text: string, { historical = false, language = 'tr' }: Pick<TughraTextOptions, 'historical' | 'language'> = {}): LetterId[][] {
  return transliterate(text, { historical, language }).words.map((w) =>
    w.tokens.flatMap((t) => t.letters.map((l) => l.id as LetterId)),
  );
}

/** Draw a tughra straight from a name typed in Latin letters. */
export function drawTughraForName(
  text: string,
  { historical = false, language = 'tr', motto = true, mahlas = '', ...options }: TughraTextOptions = {},
) {
  return drawTughra(nameToWords(text, { historical, language }), {
    ...options,
    motto: motto ? MOTTO_BENGU[historical ? 'historical' : 'modern'] : [],
    mahlas: nameToWords(mahlas, { historical, language }),
  });
}
