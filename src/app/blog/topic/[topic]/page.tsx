import type { Metadata } from 'next';
import { BlogListing, allTopics, listingMetadata } from '../../listing';

type Params = { params: Promise<{ topic: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => allTopics().map((topic) => ({ topic }));

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  return listingMetadata(1, (await params).topic);
}

export default async function BlogTopicPage({ params }: Params) {
  return <BlogListing page={1} topic={(await params).topic} />;
}
