import type { SourcedImage } from './media';
import type { RichTextParagraph } from './profile';

/** "The script" on /tughra, first part: what the Orkhon script is and where it survives. */
export const orkhonScriptParagraphs: RichTextParagraph[] = [
  [
    'The Orkhon script is the alphabet of the Göktürks, the oldest known script made for a Turkic language. It is written right to left, its letters never join, and words are divided by two dots (⁚). Its straight, angular letters were made to be cut into stone, which is why it is often called runic.',
  ],
  [
    'It is named after the Orkhon Valley in Mongolia, where it survives on great memorial stelae. Bilge Kağan raised one in 732 for his brother, the prince Kül Tigin, and his own followed in 735, a year after his death. A little earlier, around 716, the statesman Tonyukuk had his deeds carved further east. In an epic voice the texts tell the origins of the Turks, their years under Tang China and their rise again, and speak directly to the Turkic people.',
  ],
  [
    'Nikolai Yadrintsev’s expedition found the stelae in 1889, and the Danish linguist ',
    { text: 'Vilhelm Thomsen', href: 'https://en.wikipedia.org/wiki/Vilhelm_Thomsen', external: true },
    ' deciphered the script in 1893. The Kül Tigin and Bilge Kağan stones now stand at Khöshöö Tsaidam, part of the ',
    { text: 'Orkhon Valley World Heritage Site', href: 'https://whc.unesco.org/en/list/1081/', external: true },
    '.',
  ],
];

/** "The script", second part: how the letters work, and how the maker spells with them. */
export const orkhonAlphabetParagraphs: RichTextParagraph[] = [
  [
    'Four vowel signs stand for eight vowels: 𐰀 a/e, 𐰃 ı/i, 𐰆 o/u and 𐰇 ö/ü. Instead, most consonants come in two forms, one for back vowels (a ı o u) and one for front vowels (e i ö ü), so the consonants carry the vowel harmony. k has five signs that also say which vowel it sits with.',
  ],
  [
    'The inscriptions leave most vowels unwritten: a and e only appear at the end of a word, other vowels in the first syllable or at the end. That is the historical spelling. Because it is hard to read back, the maker writes every vowel by default.',
  ],
  [
    'Old Turkic had no c, f, h, j, v, w or x. The maker uses the nearest sound: c and j as ç, f as p, v as b, h as k, w with the o/u sign, x as ks. English is spelled letter by letter, with sh, ch, th, ph, ck and qu read as one sound, not by pronunciation. This is a modern adaptation: the Göktürks never wrote these names.',
  ],
];

/** The Orkhon inscriptions shown on /tughra. Public domain or CC BY-SA, as each source says. */
export const orkhonInscriptions: SourcedImage[] = [
  {
    src: '/orkhon/kul-tigin-stele.webp',
    width: 720,
    height: 960,
    alt: 'A tall weathered stone stele, its faces covered in faint rows of carved letters.',
    title: 'Kül Tigin, 732',
    caption: 'Raised by Bilge Kağan for his brother. Old Turkic covers three faces; the fourth carries a Chinese text.',
    source: { label: 'Betta27, Wikimedia Commons', href: 'https://commons.wikimedia.org/wiki/File:Kultegin_monument_Mongolia.JPG' },
  },
  {
    src: '/orkhon/kul-tigin-runes.webp',
    width: 581,
    height: 525,
    alt: 'Close-up of cracked stone carved with columns of small angular letters.',
    title: 'The runes up close',
    caption: 'A detail of the Kül Tigin stele: long lines of small angular letters, each cut into the stone.',
    source: {
      label: 'Betta27 and Hunnjazal, Wikimedia Commons',
      href: 'https://commons.wikimedia.org/wiki/File:Kultegin_monument_Mongolia_section.jpg',
    },
  },
  {
    src: '/orkhon/bilge-kagan-stele.webp',
    width: 720,
    height: 960,
    alt: 'A tall cracked stone stele with a carved top, lit in a dark room.',
    title: 'Bilge Kağan, 735',
    caption: 'The kağan’s own stele, raised a year after his death. Like his brother’s, it is bilingual, in Old Turkic and Chinese.',
    source: { label: 'Betta27, Wikimedia Commons', href: 'https://commons.wikimedia.org/wiki/File:Bilge_Khagan_monument_Mongolia.JPG' },
  },
  {
    src: '/orkhon/tonyukuk-stelae.webp',
    width: 720,
    height: 480,
    alt: 'Two pale stone pillars standing in open steppe behind a low chain fence.',
    title: 'Tonyukuk, c. 716',
    caption: 'Two pillars on the steppe east of the Orkhon, near Ulaanbaatar, where Tonyukuk tells his own story in Old Turkic alone.',
    source: {
      label: 'Vezirtonyukuk, CC BY-SA 4.0',
      href: 'https://commons.wikimedia.org/wiki/File:Bilge_Tonyukuk_-_Orkhon_Inscriptions.jpeg',
    },
  },
];

export const orkhonSources: { label: string; href: string }[] = [
  { label: 'Old Turkic script (Wikipedia)', href: 'https://en.wikipedia.org/wiki/Old_Turkic_script' },
  { label: 'Orkhon inscriptions (Wikipedia)', href: 'https://en.wikipedia.org/wiki/Orkhon_inscriptions' },
  { label: 'Orkhon Valley Cultural Landscape (UNESCO)', href: 'https://whc.unesco.org/en/list/1081/' },
  { label: 'Unicode Standard §14.8: Old Turkic', href: 'https://www.unicode.org/versions/latest/core-spec/chapter-14/' },
  { label: 'Old Turkic code chart, U+10C00–U+10C4F', href: 'https://www.unicode.org/charts/PDF/U10C00.pdf' },
  { label: 'Göktürk alfabesi (Vikipedi)', href: 'https://tr.wikipedia.org/wiki/G%C3%B6kt%C3%BCrk_alfabesi' },
];
