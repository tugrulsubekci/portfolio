import { EntryText, Prose } from '@/components/atoms';
import { SourceList, SourcedFigure, TughraAnatomy } from '@/components/molecules';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import type { RichTextParagraph } from '@/data/profile';
import type { SourcedImage } from '@/data/media';
import type { TughraPart } from '@/data/tughra';
import { ContentSection } from './ContentSection';

interface TughraInspirationProps {
  paragraphs: RichTextParagraph[];
  examples: SourcedImage[];
  parts: TughraPart[];
  sources: { label: string; href: string }[];
  number?: string;
}

const KICKER = 'font-mono text-xs tracking-[0.1em] text-faint uppercase';

/** "Inspiration" section: the Ottoman tughra, historical examples, and its parts set against the runic seal's. */
export const TughraInspiration = ({ paragraphs, examples, parts, sources, number = '02' }: TughraInspirationProps) => (
  <ContentSection id="inspiration" number={number} title="Inspiration">
    <Prose paragraphs={paragraphs} />

    <div className="mt-14 grid gap-10 sm:grid-cols-3 sm:gap-6">
      {examples.map((example) => (
        <SourcedFigure key={example.src} image={example} />
      ))}
    </div>

    <div className="mt-20 space-y-8">
      <div className="space-y-2">
        <h3 className="font-serif text-2xl text-heading">Anatomy of a tughra</h3>
        <EntryText>
          Mahmud II’s tughra, which reads “Mahmud Han bin Abdülhamid, el-muzaffer dâimâ”, with its parts numbered, and what each part becomes in Orkhon runes.
        </EntryText>
      </div>
      <figure className="m-0 max-w-2xl text-strong">
        <TughraAnatomy parts={parts} />
      </figure>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-10">#</TableHead>
            <TableHead>Part</TableHead>
            <TableHead className="hidden sm:table-cell">In an Ottoman tughra</TableHead>
            <TableHead className="hidden sm:table-cell">In the runic seal</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {parts.map((part) => (
            <TableRow key={part.n}>
              <TableCell className="pt-3 align-top font-mono text-sm text-faint">{part.n}</TableCell>
              <TableCell className="align-top whitespace-normal">
                <span className="block font-serif text-lg text-heading">{part.name}</span>
                {part.aka && <span className="block font-mono text-xs text-faint">{part.aka}</span>}
                <span className="mt-3 block text-sm leading-[1.6] text-body sm:hidden">
                  <span className={`block ${KICKER}`}>Ottoman</span>
                  {part.ottoman}
                </span>
                <span className="mt-3 block text-sm leading-[1.6] text-body sm:hidden">
                  <span className={`block ${KICKER}`}>Runic</span>
                  {part.runic}
                </span>
              </TableCell>
              <TableCell className="hidden align-top text-sm leading-[1.6] whitespace-normal text-body sm:table-cell">{part.ottoman}</TableCell>
              <TableCell className="hidden align-top text-sm leading-[1.6] whitespace-normal text-body sm:table-cell">{part.runic}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>

    <SourceList sources={sources} className="mt-14" />
  </ContentSection>
);
