import type { Metadata } from "next";

import { BreadcrumbJsonLd } from "@/shared/components/breadcrumb-json-ld";
import { JsonLd } from "@/shared/components/json-ld";
import {
  BASE_URL,
  BLOG_DESCRIPTION,
  BLOG_TAGLINE,
  BLOG_TITLE,
  RSS_ALTERNATE,
  SITE_LOCALE,
  SITE_NAME,
  X_HANDLE,
} from "@/shared/constants/app";
import { PERSON_REFERENCE, WEBSITE_ID } from "@/shared/constants/schema";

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
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Blog",
          name: BLOG_TITLE,
          description: BLOG_DESCRIPTION,
          url: `${BASE_URL}/blog`,
          isPartOf: { "@id": WEBSITE_ID },
          author: PERSON_REFERENCE,
          blogPost: posts.map(({ slug, title, publishedAt }) => ({
            "@type": "BlogPosting",
            headline: title,
            url: `${BASE_URL}/blog/${slug}`,
            datePublished: publishedAt,
            author: PERSON_REFERENCE,
          })),
        }}
      />
      <BreadcrumbJsonLd
        items={[
          { name: "Home", path: "/" },
          { name: BLOG_TITLE, path: "/blog" },
        ]}
      />

      <header className="flex flex-col gap-3">
        {/* Google titles its links from the h1, so keep the plain name there. */}
        <h1 className="sr-only">{BLOG_TITLE}</h1>

        <p className="title text-4xl leading-[1.1] font-[450] tracking-[-0.06em] md:text-5xl">
          the blog, or whatever
        </p>

        <p className="text-muted-foreground max-w-xl">{BLOG_TAGLINE}</p>
      </header>

      {/* data-nosnippet: Google was using card text to describe this page. */}
      <div data-nosnippet>
        <PostsExplorer posts={posts} />
      </div>
    </section>
  );
}
