import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ALPHABET, type LetterId } from '@/lib/orkhon';

const VOWELS: LetterId[] = ['A', 'I', 'O', 'OE'];
const PAIRS: [sound: string, back: LetterId, front: LetterId][] = [
  ['b', 'B1', 'B2'],
  ['d', 'D1', 'D2'],
  ['g, ğ', 'G1', 'G2'],
  ['l', 'L1', 'L2'],
  ['n', 'N1', 'N2'],
  ['r', 'R1', 'R2'],
  ['s', 'S1', 'S2'],
  ['t', 'T1', 'T2'],
  ['y', 'Y1', 'Y2'],
];
const K: LetterId[] = ['AQ', 'IQ', 'OQ', 'EK', 'OEK'];
const SINGLE: LetterId[] = ['C', 'M', 'P', 'SH', 'Z', 'NG'];
const LIGATURES: LetterId[] = ['NT', 'NC', 'NY', 'LT'];

const KICKER = 'font-mono text-xs tracking-[0.1em] text-faint uppercase';

/** One letter: the rune, what it writes, and its scholarly transliteration. */
const Rune = ({ id, inline = false }: { id: LetterId; inline?: boolean }) => {
  const l = ALPHABET[id];
  return (
    <span className={inline ? 'inline-flex items-baseline gap-3' : 'flex flex-col items-center gap-1 text-center'}>
      <span lang="otk" className="font-orkhon text-3xl leading-none text-strong">
        {l.char}
      </span>
      <span className="font-mono text-xs text-faint">{l.value}</span>
    </span>
  );
};

/** A labelled group of letter tiles. */
const Group = ({ title, note, ids }: { title: string; note: string; ids: LetterId[] }) => (
  <div className="space-y-3">
    <div>
      <h4 className={KICKER}>{title}</h4>
      <p className="mt-1 text-sm text-body">{note}</p>
    </div>
    <ul className={`grid gap-2 ${ids.length === 4 ? 'grid-cols-4 sm:grid-cols-6' : 'grid-cols-3 sm:grid-cols-6'}`}>
      {ids.map((id) => (
        <li key={id} className="space-y-2 border border-line px-2 py-3">
          <Rune id={id} />
          <span className="block text-center text-xs leading-snug text-body">{ALPHABET[id].description}</span>
        </li>
      ))}
    </ul>
  </div>
);

/** The 37 Orkhon letters, grouped the way the script works: vowels, back/front pairs, the five k's, the rest. */
export const OrkhonAlphabet = () => (
  <div className="space-y-12">
    <Group title="Vowels" note="Four signs for eight vowels." ids={VOWELS} />

    <div className="space-y-3">
      <div>
        <h4 className={KICKER}>Consonants in pairs</h4>
        <p className="mt-1 text-sm text-body">One form beside back vowels, another beside front vowels.</p>
      </div>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Sound</TableHead>
            <TableHead>With a ı o u</TableHead>
            <TableHead>With e i ö ü</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {PAIRS.map(([sound, back, front]) => (
            <TableRow key={sound}>
              <TableCell className="font-mono text-sm text-strong">{sound}</TableCell>
              <TableCell>
                <Rune id={back} inline />
              </TableCell>
              <TableCell>
                <Rune id={front} inline />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>

    <Group title="Five k’s" note="Each also says which vowel stands beside it." ids={K} />
    <Group title="One form" note="Used with every vowel." ids={SINGLE} />
    <Group title="Ligatures" note="One sign for two sounds; the maker uses them in historical spelling." ids={LIGATURES} />
  </div>
);
