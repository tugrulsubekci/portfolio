import { describe, expect, it } from 'vitest';
import { cleanName, decodeShare, DEFAULT_SHARE, encodeShare, isSharePath, redactShareUrl, type TughraShare } from './share';

const share = (overrides: Partial<TughraShare> = {}): TughraShare => ({ ...DEFAULT_SHARE, name: 'Tuğrul Sübekci', ...overrides });

describe('encodeShare', () => {
  it('writes only the name when every choice is the default', () => {
    expect(encodeShare(share())).toBe(encodeURIComponent('Tuğrul_Sübekci'));
  });

  it('writes the choices that differ, in a fixed order', () => {
    const segment = encodeShare(
      share({ mahlas: 'Bilge Han', language: 'en', historical: true, motto: false, layout: 'stacked', tug: 'stepped', arms: 'sun', shaftHeight: 300, weight: 8.5, tilt: -4 }),
    );
    expect(decodeURIComponent(segment!)).toBe(
      'Tuğrul_Sübekci~m=Bilge_Han~l=en~h=1~b=0~lay=stacked~tug=stepped~arms=sun~sh=300~w=8.5~t=-4',
    );
  });

  it('returns null without a name', () => {
    expect(encodeShare(share({ name: '  ' }))).toBeNull();
    expect(encodeShare(share({ name: '123 ~%_' }))).toBeNull();
  });
});

describe('decodeShare', () => {
  it('round-trips every choice', () => {
    const full = share({ mahlas: 'Bilge Han', language: 'en', historical: true, motto: false, layout: 'stacked', tug: 'horsetail', arms: 'kayi', shaftHeight: 140, weight: 11, tilt: 10 });
    expect(decodeShare(encodeShare(full)!)).toEqual(full);
    expect(decodeShare(encodeShare(share())!)).toEqual(share());
  });

  it('reads a segment the router has already percent-decoded', () => {
    expect(decodeShare('Tuğrul_Sübekci~tug=stepped')).toEqual(share({ tug: 'stepped' }));
    expect(decodeShare('Tu%C4%9Frul_S%C3%BCbekci%7Etug%3Dstepped')).toEqual(share({ tug: 'stepped' }));
  });

  it('falls back to defaults for unknown or invalid fields', () => {
    expect(decodeShare('Bilge~tug=rocket~arms=~l=fr~lay=grid~sh=abc~zzz=1~b=maybe')).toEqual(share({ name: 'Bilge' }));
  });

  it('clamps numbers to the maker ranges and steps', () => {
    expect(decodeShare('Bilge~sh=9999~w=4.3~t=-50')).toMatchObject({ shaftHeight: 440, weight: 4.5, tilt: -10 });
  });

  it('returns null without a usable name', () => {
    expect(decodeShare('')).toBeNull();
    expect(decodeShare('~tug=stepped')).toBeNull();
    expect(() => decodeShare('%E0%A4%A')).not.toThrow();
  });

  it('limits the name and mahlas lengths', () => {
    const decoded = decodeShare(`${'a'.repeat(100)}~m=${'b'.repeat(40)}`)!;
    expect(decoded.name).toHaveLength(60);
    expect(decoded.mahlas).toHaveLength(16);
  });
});

describe('cleanName', () => {
  it('keeps letters in any script, apostrophes, hyphens and dots', () => {
    expect(cleanName("  Jean-Luc   O’Neil Jr. ")).toBe('Jean-Luc O’Neil Jr.');
    expect(cleanName('Ömer Çağrı')).toBe('Ömer Çağrı');
  });

  it('drops markup, digits and the URL separators', () => {
    expect(cleanName('<b>Ali</b>_~%42')).toBe('bAlib');
  });
});

describe('redactShareUrl', () => {
  it('hides the name of a shared tughra', () => {
    expect(redactShareUrl('https://tugrulsubekci.com/tughra/Bilge~tug=sun?x=1')).toBe('https://tugrulsubekci.com/tughra/shared?x=1');
  });

  it('leaves other URLs alone', () => {
    for (const url of ['https://tugrulsubekci.com/tughra', 'https://tugrulsubekci.com/blog/logo-as-code', 'not a url']) {
      expect(redactShareUrl(url)).toBe(url);
    }
  });

  it('recognises share paths only', () => {
    expect(isSharePath('/tughra/Bilge')).toBe(true);
    expect(isSharePath('/tughra')).toBe(false);
    expect(isSharePath('/tughra/a/b')).toBe(false);
  });
});
