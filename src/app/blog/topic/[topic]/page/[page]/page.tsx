import type { Metadata } from 'next';
import { BlogListing, allTopics, laterPages, listingMetadata, toPage } from '../../../../listing';

type Params = { params: Promise<{ topic: string; page: string }> };

export const dynamicParams = false;
export const generateStaticParams = () =>
  allTopics().flatMap((topic) => laterPages(topic).map((page) => ({ topic, page })));

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { topic, page } = await params;
  return listingMetadata(toPage(page), topic);
}

export default async function BlogTopicPagePage({ params }: Params) {
  const { topic, page } = await params;
  return <BlogListing page={toPage(page)} topic={topic} />;
}
