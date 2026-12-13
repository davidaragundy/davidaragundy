import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { JsonLd } from "@/shared/components/json-ld";
import {
  AUTHOR_NAME,
  AUTHOR_USERNAME,
  BASE_URL,
  RSS_ALTERNATE,
  SITE_NAME,
} from "@/shared/constants/app";
import {
  PERSON_ID,
  PERSON_SCHEMA,
  WEBSITE_ID,
} from "@/shared/constants/schema";

import { PostCard } from "@/features/blog/components/post-card";
import { getPostSummaries } from "@/features/blog/queries/get-posts";

export const metadata: Metadata = {
  alternates: { canonical: "/", types: RSS_ALTERNATE },
};

const LATEST_POSTS_COUNT = 2;

export default async function Page() {
  const posts = await getPostSummaries();
  const latestPosts = posts.slice(0, LATEST_POSTS_COUNT);

  return (
    <div className="flex flex-col gap-16">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "WebSite",
              "@id": WEBSITE_ID,
              url: BASE_URL,
              name: SITE_NAME,
              alternateName: AUTHOR_USERNAME,
              publisher: { "@id": PERSON_ID },
            },
            {
              "@type": "ProfilePage",
              url: BASE_URL,
              name: SITE_NAME,
              isPartOf: { "@id": WEBSITE_ID },
              mainEntity: { "@id": PERSON_ID },
            },
            PERSON_SCHEMA,
          ],
        }}
      />

      <section className="flex max-w-2xl flex-col gap-6">
        <h1 className="title text-4xl leading-[1.1] font-[450] tracking-[-0.06em] md:text-5xl">
          {AUTHOR_NAME}
        </h1>

        <p className="text-muted-foreground text-lg leading-8">
          i build websites and apps. results may vary. check out my{" "}
          <Link className="underline underline-offset-4" href="/projects">
            web projects
          </Link>{" "}
          to see the proof (or the wreckage), from the WiDS Guayaquil conference
          site to Twittesia, where everything disappears after 24 hours. i also{" "}
          <Link className="underline underline-offset-4" href="/blog">
            write about software and AI
          </Link>
          .
        </p>
      </section>

      {latestPosts.length > 0 ? (
        <section className="flex flex-col gap-6">
          <div className="flex items-baseline justify-between gap-4">
            <h2 className="text-2xl leading-8 font-[450] tracking-[-0.04em]">
              Latest posts
            </h2>

            <Link
              href="/blog"
              className="text-muted-foreground hover:text-foreground inline-flex cursor-pointer items-center gap-1.5 text-sm transition-colors"
            >
              All posts
              <ArrowRight className="size-3.5" />
            </Link>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {latestPosts.map((post) => (
              <PostCard key={post.slug} post={post} />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
