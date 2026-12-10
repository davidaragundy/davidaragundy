import type { Metadata } from "next";

import {
  BLOG_DESCRIPTION,
  BLOG_TITLE,
  RSS_ALTERNATE,
  SITE_LOCALE,
  SITE_NAME,
  X_HANDLE,
} from "@/shared/constants/app";

import { PostsExplorer } from "@/features/blog/components/posts-explorer";
import { getPostSummaries } from "@/features/blog/queries/get-posts";

export const metadata: Metadata = {
  title: BLOG_TITLE,
  description: BLOG_DESCRIPTION,
  alternates: { canonical: "/blog", types: RSS_ALTERNATE },
  openGraph: {
    title: BLOG_TITLE,
    description: BLOG_DESCRIPTION,
    type: "website",
    url: "/blog",
    siteName: SITE_NAME,
    locale: SITE_LOCALE,
  },
  twitter: {
    card: "summary_large_image",
    title: BLOG_TITLE,
    description: BLOG_DESCRIPTION,
    site: X_HANDLE,
    creator: X_HANDLE,
  },
};

export default async function Page() {
  const posts = await getPostSummaries();

  return (
    <section className="flex flex-col gap-10">
      <header className="flex flex-col gap-3">
        <h1 className="title text-4xl leading-[1.1] font-[450] tracking-[-0.06em] md:text-5xl">
          the blog, or whatever
        </h1>

        <p className="text-muted-foreground max-w-xl">{BLOG_DESCRIPTION}</p>
      </header>

      <PostsExplorer posts={posts} />
    </section>
  );
}
