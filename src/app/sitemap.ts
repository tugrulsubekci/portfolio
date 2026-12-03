import { MetadataRoute } from "next";
import { listingHref, pageCount } from "@/lib/blog/listing";
import { getPosts } from "@/lib/blog/posts";
import { isoDay } from "@/lib/blog/schema";
import { SITE_URL } from "@/lib/site";
import { privacyUpdated } from "@/data/privacy";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = SITE_URL;
  const posts = getPosts().filter((post) => !post.draft);

  return [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 1.0,
    },
    {
      url: `${baseUrl}/archive`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${baseUrl}/tughra`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${baseUrl}/stats`,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 0.5,
    },
    {
      url: `${baseUrl}/privacy`,
      lastModified: new Date(privacyUpdated),
      changeFrequency: "yearly",
      priority: 0.3,
    },
    ...(posts.length
      ? [
          {
            url: `${baseUrl}/blog`,
            lastModified: new Date(isoDay(posts[0].updated)),
            changeFrequency: "weekly" as const,
            priority: 0.8,
          },
          // Later pages of the index (topic lists are noindex, so they stay out).
          ...Array.from({ length: pageCount(posts.length) - 1 }, (_, i) => ({
            url: `${baseUrl}${listingHref(i + 2)}`,
            lastModified: new Date(isoDay(posts[0].updated)),
            changeFrequency: "weekly" as const,
            priority: 0.5,
          })),
        ]
      : []),
    // Only real content changes move lastModified (the post's `updated` date).
    ...posts.map((post) => ({
      url: `${baseUrl}/blog/${post.slug}`,
      lastModified: new Date(isoDay(post.updated)),
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
  ];
}
