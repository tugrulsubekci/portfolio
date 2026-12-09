import type { ArmStyle, TugStyle } from '@/lib/tughra';
import type { SourcedImage } from './media';
import type { RichTextParagraph } from './profile';

/** Names for the tuğ (standard) on each shaft. */
export const tugLabels: Record<TugStyle, string> = {
  pennant: 'Pennant',
  swallowtail: 'Swallowtail',
  streamer: 'Streamer',
  horsetail: 'Horsetail',
  stepped: 'Three pennants',
  finial: 'Heptagon finial',
};

/** Names for the arms reaching right from the first letter, with what each one draws. */
export const armLabels: Record<ArmStyle, { label: string; meaning: string }> = {
  arrows: { label: 'Üçok', meaning: 'three arrows, from the Oğuz Kağan legend' },
  stars: { label: 'Yedigen', meaning: 'the seven stars of the Big Dipper' },
  sword: { label: 'Kılıç, hançer', meaning: 'a sword and a dagger' },
  bow: { label: 'Yay', meaning: 'a drawn composite bow' },
  kayi: { label: 'Kayı tamga', meaning: 'a bow with two arrows, as the Kayı mark is usually drawn' },
  sun: { label: 'Kün', meaning: 'seven rays of the sun' },
  spear: { label: 'Mızrak', meaning: 'a lance with a horsetail tassel' },
  wing: { label: 'Kartal kanadı', meaning: "an eagle's wing" },
  otuken: { label: 'Ötüken', meaning: 'the three peaks of the sacred mountain' },
  sky: { label: 'Yedi kat gök', meaning: 'the seven-layered sky' },
  bars: { label: 'Bars', meaning: 'two plain arms with blade tips' },
};

const TDV = 'https://islamansiklopedisi.org.tr/tugra';

/** The "Inspiration" section of /tughra: why the seal exists and where its form comes from. */
export const inspirationParagraphs: RichTextParagraph[] = [
  [
    'An Ottoman tughra is a sultan’s signature drawn as a single emblem. A calligrapher, the tuğrakeş, designed one at the start of each reign; it headed every firman and treaty and was struck on the coins. The office that drew it reaches back, as ',
    { text: 'M. Uğur Derman', href: TDV, external: true },
    ' notes, to the Seljuk chancery of Tuğrul Bey, the dynasty’s founder and my namesake.',
  ],
  [
    'Six centuries of calligraphers refined one fixed anatomy, the parts below, while each sultan’s name filled it differently. I wanted that anatomy for my own name, written not in Arabic letters but in Orkhon runes: the first alphabet made for a Turkic language, and one hardly anyone can read today. The runes are straight, cut to be carved in stone, so the seal keeps the tughra’s order and draws its curves as straight lines. An old technique, set in forgotten letters.',
  ],
  [
    'This is a modern design, not a historical form: the Göktürks never drew tughras, and the Ottomans never wrote in runes. The seal in this site’s footer was made with the maker above.',
  ],
];

/** Historical tughras shown on /tughra: early, classical and late. Public domain, CC0 or CC BY-SA, as each source says. */
export const tughraExamples: SourcedImage[] = [
  {
    src: '/tughra/orhan-gazi-1348.webp',
    width: 474,
    height: 400,
    alt: 'A sparse ink tughra: three upright strokes and long loops reaching left.',
    title: 'Orhan Gazi, 1348',
    caption:
      'One of the earliest Ottoman tughras, “Orhân bin ʿOsmân”. The alifs already stand upright, and the n’s sweep left into the loops that become the beyze.',
    source: { label: 'Wikimedia Commons', href: 'https://commons.wikimedia.org/wiki/File:TugraOrhan1348.jpg' },
  },
  {
    src: '/tughra/suleyman-1555.webp',
    width: 960,
    height: 775,
    alt: 'A large tughra outlined in blue and filled with gold and blue floral illumination.',
    title: 'Süleyman the Magnificent, c. 1555–60',
    caption: 'The classical form, cut from a firman and illuminated with gold and blue scrolls. Ink, opaque watercolour and gold on paper.',
    source: { label: 'The Met, 38.149.1', href: 'https://www.metmuseum.org/art/collection/search/449533' },
  },
  {
    src: '/tughra/mahmud-ii-1815.webp',
    width: 960,
    height: 640,
    alt: 'A gilded tughra on a dark green oval above a marble gate, with a smaller gilded word at its upper right.',
    title: 'Mahmud II, 1815',
    caption:
      'Above the Gate of Salutation, Topkapı Palace, dated 1230 AH. At the upper right is his mahlas, ʿAdlî, “the just”.',
    source: {
      label: 'José Luiz Bernardes Ribeiro, CC BY-SA 3.0',
      href: 'https://commons.wikimedia.org/wiki/File:Tughra_of_Mahmud_II_on_the_Gate_of_Salutation,_Topkapi_Palace.jpg',
    },
  },
];

export interface TughraPart {
  /** Number shown on the diagram. */
  n: number;
  name: string;
  /** Other names for the part. */
  aka?: string;
  ottoman: string;
  runic: string;
  /** Marker position on the Mahmud II diagram (in `MAHMUD_TUGHRA.viewBox` units), if the part is marked there. */
  marker?: { x: number; y: number; /** Draw a leader line to this point. */ to?: { x: number; y: number } };
}

/** The parts of a tughra (after Derman, TDV İslâm Ansiklopedisi) and what each becomes in the runic seal. */
export const tughraParts: TughraPart[] = [
  {
    n: 1,
    name: 'Sere',
    aka: 'kürsü, taht',
    ottoman: 'The base: the sultan’s name and his father’s, with şah and han, stacked in one block.',
    runic: 'The name in Orkhon runes, right to left, in one row or with the surname stacked below.',
    marker: { x: 63, y: 58 },
  },
  {
    n: 2,
    name: 'Tuğ',
    aka: 'elif',
    ottoman: 'Three tall shafts rising from the sere, drawn from the name’s alifs. Always three, however many alifs the name has.',
    runic: 'Up to three letters of each word with an upright stem grow tall; the surname’s shafts are shorter.',
    marker: { x: 47.5, y: 12 },
  },
  {
    n: 3,
    name: 'Zülfe',
    ottoman: 'The curls that fall from the tops of the tuğs, like pennants in the wind.',
    runic: 'The standard on each shaft: pennant, swallowtail, streamer, horsetail, three pennants or a heptagon finial.',
    marker: { x: 33.5, y: 19.5 },
  },
  {
    n: 4,
    name: 'Beyze',
    aka: 'inner and outer',
    ottoman: 'Two nested loops sweeping left, made from the n’s of bin and han.',
    runic: 'A heptagon, seven being sacred in Turkic tradition, with its left edges doubled for the two loops.',
    marker: { x: 12.5, y: 31 },
  },
  {
    n: 5,
    name: 'Kol',
    aka: 'hançer',
    ottoman: 'The loops’ extension: two parallel lines reaching right like a blade.',
    runic: 'Arms grown from the name’s first letter, in eleven forms: arrows, a bow, a sword, the Big Dipper and more.',
    marker: { x: 76, y: 45.5 },
  },
  {
    n: 6,
    name: 'Dua',
    ottoman: 'The prayer el-muzaffer dâimâ, “ever victorious”: muzaffer is the knot at the heart and the thin stroke sweeping left through the loops; dâimâ, “always”, is the small figure inside the inner beyze.',
    marker: { x: 30.5, y: 26.5, to: { x: 34.4, y: 31.4 } },
    runic: 'Inside the heptagon, 𐰋𐰀𐰭𐰏𐰇 bengü, “eternal”: the word the Orkhon stelae use for themselves, bengü taş.',
  },
  {
    n: 7,
    name: 'Mahlas',
    ottoman: 'A second name or epithet at the upper right, a custom begun by the calligrapher Mustafa Râkım: Mahmud II’s ʿAdlî, on the Topkapı gate above. Not in this drawing.',
    runic: 'An optional word of your own, in small runes at the upper right.',
  },
];

/** Sources for the "Inspiration" section. */
export const tughraSources: { label: string; href: string }[] = [
  { label: 'M. Uğur Derman, “Tuğra”, TDV İslâm Ansiklopedisi', href: TDV },
  { label: 'Tughra (Wikipedia)', href: 'https://en.wikipedia.org/wiki/Tughra' },
  { label: 'Tuğra (Vikipedi)', href: 'https://tr.wikipedia.org/wiki/Tu%C4%9Fra' },
  { label: 'Tughra of Süleyman the Magnificent, The Met', href: 'https://www.metmuseum.org/art/collection/search/449533' },
  { label: 'Tughra of Mahmud II, vector, CC0 (Wikimedia Commons)', href: 'https://commons.wikimedia.org/wiki/File:Tughra_Mahmud_II_bw.svg' },
  {
    label: 'Tughra of Mahmud II, word by word, animated (Wikimedia Commons)',
    href: 'https://commons.wikimedia.org/wiki/File:Tughra_Mahmuds_II.gif',
  },
];
