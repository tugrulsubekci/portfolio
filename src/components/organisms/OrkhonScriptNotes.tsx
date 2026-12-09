import { Prose } from '@/components/atoms';
import { OrkhonAlphabet, SourceList, SourcedFigure } from '@/components/molecules';
import type { SourcedImage } from '@/data/media';
import type { RichTextParagraph } from '@/data/profile';
import { ContentSection } from './ContentSection';

interface OrkhonScriptNotesProps {
  /** What the script is and where it survives. */
  paragraphs: RichTextParagraph[];
  /** Photos of the inscriptions. */
  inscriptions: SourcedImage[];
  /** How the letters work and how the maker spells with them. */
  alphabetParagraphs: RichTextParagraph[];
  sources: { label: string; href: string }[];
  number?: string;
}

/** "The script" section: the Orkhon inscriptions, the alphabet and how the maker spells, with sources. */
export const OrkhonScriptNotes = ({
  paragraphs,
  inscriptions,
  alphabetParagraphs,
  sources,
  number = '03',
}: OrkhonScriptNotesProps) => (
  <ContentSection id="script" number={number} title="The script">
    <Prose paragraphs={paragraphs} />

    <div className="mt-14 grid gap-10 sm:grid-cols-2 sm:gap-6">
      {inscriptions.map((image) => (
        <SourcedFigure key={image.src} image={image} aspect="portrait" />
      ))}
    </div>

    <div className="mt-20 space-y-8">
      <h3 className="font-serif text-2xl text-heading">The alphabet</h3>
      <Prose paragraphs={alphabetParagraphs} />
      <OrkhonAlphabet />
    </div>

    <SourceList sources={sources} className="mt-14" />
  </ContentSection>
);
