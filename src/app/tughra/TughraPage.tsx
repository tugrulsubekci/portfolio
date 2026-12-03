import { ContentSection, OrkhonScriptNotes, TughraInspiration, TughraMaker } from '@/components/organisms';
import { ArchiveTemplate } from '@/components/templates';
import { orkhonAlphabetParagraphs, orkhonInscriptions, orkhonScriptParagraphs, orkhonSources } from '@/data/orkhon';
import { profile } from '@/data/profile';
import { inspirationParagraphs, tughraExamples, tughraParts, tughraSources } from '@/data/tughra';
import { orkhonFont } from '@/lib/fonts';
import type { TughraShare } from '@/lib/tughra';

/** The /tughra page body; a shared link opens it with the sender's choices in the maker. */
export function TughraPage({ shared }: { shared?: TughraShare }) {
  return (
    <ArchiveTemplate
      title={shared ? `${shared.name} in Orkhon runes` : 'A tughra in Orkhon runes'}
      kicker="Lab · Tughra"
      lede={
        shared
          ? 'Someone drew this name as an Ottoman seal in the runes of the Göktürk inscriptions. Change it, or type your own.'
          : 'Type a name to read it in the runes of the Göktürk inscriptions and see it drawn as an Ottoman seal.'
      }
      breadcrumbs={[{ label: 'Home', href: '/' }, shared ? { label: 'Tughra', href: '/tughra' } : { label: 'Tughra' }, ...(shared ? [{ label: shared.name }] : [])]}
      backLink={{ href: '/', label: profile.name }}
    >
      <div className={orkhonFont.variable}>
        <ContentSection id="make" number="01" title={shared ? 'Make it yours' : 'Make your tughra'}>
          <TughraMaker initial={shared} />
        </ContentSection>
        <TughraInspiration
          number="02"
          paragraphs={inspirationParagraphs}
          examples={tughraExamples}
          parts={tughraParts}
          sources={tughraSources}
        />
        <OrkhonScriptNotes
          number="03"
          paragraphs={orkhonScriptParagraphs}
          inscriptions={orkhonInscriptions}
          alphabetParagraphs={orkhonAlphabetParagraphs}
          sources={orkhonSources}
        />
      </div>
    </ArchiveTemplate>
  );
}
