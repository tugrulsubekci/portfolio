import type { Metadata } from 'next';
import { BlogListing, laterPages, listingMetadata, toPage } from '../../listing';

type Params = { params: Promise<{ page: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => laterPages().map((page) => ({ page }));

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  return listingMetadata(toPage((await params).page));
}

export default async function BlogPage({ params }: Params) {
  return <BlogListing page={toPage((await params).page)} />;
}
