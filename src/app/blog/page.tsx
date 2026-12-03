import { BlogListing, listingMetadata } from './listing';

export const metadata = listingMetadata(1);

export default function BlogIndexPage() {
  return <BlogListing page={1} />;
}
