import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { Separator } from "@/shared/components/ui/separator";
import { BreadcrumbJsonLd } from "@/shared/components/breadcrumb-json-ld";
import { JsonLd } from "@/shared/components/json-ld";
import {
  AUTHOR_NAME,
  AVATAR_URL,
  BASE_URL,
  BLOG_TITLE,
  SITE_LOCALE,
  RSS_ALTERNATE,
  SITE_NAME,
  X_HANDLE,
} from "@/shared/constants/app";
import { PERSON_REFERENCE } from "@/shared/constants/schema";

import { CustomMDX } from "@/features/blog/components/custom-mdx";
import { PostMeta } from "@/features/blog/components/post-meta";
import { PostSkeleton } from "@/features/blog/components/post-skeleton";
import { getPost, getPosts } from "@/features/blog/queries/get-posts";
import { getReadTime } from "@/features/blog/utils/read-time";

export async function generateStaticParams() {
  const posts = await getPosts();

  return posts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata(
  props: PageProps<"/blog/[slug]">,
): Promise<Metadata> {
  const { slug } = await props.params;
  const post = await getPost(slug);

  if (!post) return { robots: { index: false } };

  const { title, publishedAt, summary } = post.metadata;
  const url = `/blog/${slug}`;

  return {
    title,
    description: summary,
    alternates: {
      canonical: url,
      types: { "text/markdown": `${url}.md`, ...RSS_ALTERNATE },
    },
    openGraph: {
      title,
      description: summary,
      type: "article",
      publishedTime: publishedAt,
      authors: [AUTHOR_NAME],
      url,
      siteName: SITE_NAME,
      locale: SITE_LOCALE,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: summary,
      site: X_HANDLE,
      creator: X_HANDLE,
    },
  };
}

// The slug is read inside Suspense so every link to a post can share one
// prefetched shell (Partial Prefetching); the post itself streams in.
export default function Page(props: PageProps<"/blog/[slug]">) {
  return (
    <section className="mx-auto flex w-full max-w-2xl flex-col">
      <Suspense fallback={<PostSkeleton />}>
        <Post params={props.params} />
      </Suspense>
    </section>
  );
}

const Post = async ({
  params,
}: {
  params: PageProps<"/blog/[slug]">["params"];
}) => {
  const { slug } = await params;
  const post = await getPost(slug);

  if (!post) notFound();

  const { title, publishedAt, summary } = post.metadata;
  const readTime = getReadTime(post.content);

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BlogPosting",
          headline: title,
          datePublished: publishedAt,
          description: summary,
          keywords: post.metadata.tags,
          image: `${BASE_URL}/blog/${slug}/opengraph-image`,
          url: `${BASE_URL}/blog/${slug}`,
          author: PERSON_REFERENCE,
          publisher: PERSON_REFERENCE,
          mainEntityOfPage: {
            "@type": "WebPage",
            "@id": `${BASE_URL}/blog/${slug}`,
          },
        }}
      />

      <BreadcrumbJsonLd
        items={[
          { name: "Home", path: "/" },
          { name: BLOG_TITLE, path: "/blog" },
          { name: title, path: `/blog/${slug}` },
        ]}
      />

      <nav
        aria-label="Breadcrumb"
        className="text-muted-foreground flex items-center gap-2 text-sm"
      >
        <Link
          href="/blog"
          className="hover:text-foreground cursor-pointer transition-colors"
        >
          Blog
        </Link>

        {post.metadata.tags[0] ? (
          <>
            <span aria-hidden>/</span>
            <span>{post.metadata.tags[0]}</span>
          </>
        ) : null}
      </nav>

      <header className="mt-6 flex flex-col gap-6">
        <h1 className="title text-4xl leading-[1.1] font-[450] tracking-[-0.06em] md:text-5xl">
          {title}
        </h1>

        <p className="text-muted-foreground text-lg leading-7 text-balance">
          {summary}
        </p>

        <div className="flex flex-wrap items-center gap-x-6 gap-y-3 text-sm">
          <div className="flex items-center gap-3">
            <Image
              src={AVATAR_URL}
              alt=""
              width={28}
              height={28}
              className="size-7 rounded-full object-cover"
            />

            <span className="text-foreground">{AUTHOR_NAME}</span>
          </div>

          <PostMeta publishedAt={publishedAt} readTime={readTime} slug={slug} />
        </div>
      </header>

      <Separator className="my-10" />

      <article className="prose">
        <CustomMDX source={post.content} />
      </article>
    </>
  );
};
