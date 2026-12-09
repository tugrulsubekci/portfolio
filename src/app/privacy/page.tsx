import type { Metadata } from 'next';
import { AnalyticsOptOut, PolicySection, StorageTable } from '@/components/molecules';
import { ArchiveTemplate } from '@/components/templates';
import {
  askSection,
  changesSection,
  choicesSection,
  googleSection,
  privacyIntro,
  privacyUpdated,
  statisticsSection,
  storageItems,
  storageSection,
} from '@/data/privacy';
import { profile } from '@/data/profile';
import { SITE_URL } from '@/lib/site';

const title = 'Privacy';
const description =
  'What tugrulsubekci.com collects and stores: cookieless visit statistics from Vercel, Google Analytics only with your consent, and how to change your choices.';

export const metadata: Metadata = {
  title,
  description,
  openGraph: { title: `${title} | ${profile.name}`, description, url: `${SITE_URL}/privacy`, type: 'website' },
  alternates: { canonical: `${SITE_URL}/privacy` },
};

const updated = new Date(`${privacyUpdated}T12:00:00Z`).toLocaleDateString('en-GB', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'Europe/London',
});

export default function PrivacyPage() {
  return (
    <ArchiveTemplate
      title="Privacy"
      kicker={`Privacy · Updated ${updated}`}
      lede="What this site collects, what it keeps in your browser, and how to opt out."
      breadcrumbs={[{ label: 'Home', href: '/' }, { label: 'Privacy' }]}
      backLink={{ href: '/', label: profile.name }}
    >
      <div className="flex flex-col gap-14">
        <PolicySection {...privacyIntro} />
        <PolicySection {...statisticsSection} />
        <PolicySection {...googleSection} />
        <PolicySection {...askSection} />
        <PolicySection {...storageSection}>
          <StorageTable items={storageItems} />
        </PolicySection>
        <PolicySection {...choicesSection}>
          <AnalyticsOptOut />
        </PolicySection>
        <PolicySection {...changesSection} />
      </div>
    </ArchiveTemplate>
  );
}
