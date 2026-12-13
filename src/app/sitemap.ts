import type { MetadataRoute } from "next";

import { BASE_URL, navItems } from "@/shared/constants/app";

import { getPosts } from "@/features/blog/queries/get-posts";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const posts = await getPosts();

  // Publication dates don't track edits. Omit lastmod until we record revisions.
  return [
    ...navItems.map(({ href }) => ({ url: new URL(href, BASE_URL).href })),
    ...posts.map(({ slug }) => ({ url: `${BASE_URL}/blog/${slug}` })),
  ];
}
