import type { Metadata } from "next";
import Link from "next/link";

import { BreadcrumbJsonLd } from "@/shared/components/breadcrumb-json-ld";
import { JsonLd } from "@/shared/components/json-ld";
import {
  ABOUT_DESCRIPTION,
  ABOUT_HEADING,
  ABOUT_TAGLINE,
  ABOUT_TITLE,
  AUTHOR_NAME,
  BASE_URL,
  EMAIL,
  RSS_ALTERNATE,
  SITE_LOCALE,
  SITE_NAME,
  X_HANDLE,
} from "@/shared/constants/app";
import { PERSON_SCHEMA, WEBSITE_ID } from "@/shared/constants/schema";

export const metadata: Metadata = {
  title: ABOUT_TITLE,
  description: ABOUT_DESCRIPTION,
  alternates: { canonical: "/about", types: RSS_ALTERNATE },
  openGraph: {
    title: ABOUT_TITLE,
    description: ABOUT_DESCRIPTION,
    type: "profile",
    url: "/about",
    siteName: SITE_NAME,
    locale: SITE_LOCALE,
  },
  twitter: {
    card: "summary_large_image",
    title: ABOUT_TITLE,
    description: ABOUT_DESCRIPTION,
    site: X_HANDLE,
    creator: X_HANDLE,
  },
};

export default function Page() {
  return (
    <section className="flex max-w-2xl flex-col gap-10">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ProfilePage",
          name: `About ${AUTHOR_NAME}`,
          description: ABOUT_DESCRIPTION,
          url: `${BASE_URL}/about`,
          isPartOf: { "@id": WEBSITE_ID },
          mainEntity: PERSON_SCHEMA,
        }}
      />
      <BreadcrumbJsonLd
        items={[
          { name: "Home", path: "/" },
          { name: ABOUT_TITLE, path: "/about" },
        ]}
      />

      <header className="flex flex-col gap-3">
        <h1 className="title text-4xl leading-[1.1] font-[450] tracking-[-0.06em] md:text-5xl">
          {ABOUT_HEADING}
        </h1>

        <p className="text-muted-foreground max-w-xl">{ABOUT_TAGLINE}</p>
      </header>

      <div className="prose">
        <p>
          i&apos;m David Aragundy, and i build things for the internet.
          websites, apps, and the occasional thing nobody asked for. most of
          them work. the rest are what professionals call a learning experience.
        </p>

        <p>
          i can take an idea from &quot;wouldn&apos;t it be cool if&quot; to
          something real people can click on. i design it, build it, ship it,
          break it, and fix it before anyone notices. if you noticed, it was a
          feature.
        </p>

        <p>
          i learn fast, mostly because i&apos;ve already made all the mistakes.
          i also care way too much about details, like whether a background is
          one shade too dark. nobody asked. it&apos;s fixed anyway.
        </p>

        <p>
          am i the goat? that&apos;s not for me to say. but i wrote this page,
          so yes.
        </p>

        <p>
          talk is cheap, though. the evidence is in{" "}
          <Link href="/projects">projects</Link>, the opinions are in the{" "}
          <Link href="/blog">blog</Link>, and complaints or compliments go to{" "}
          <a href={`mailto:${EMAIL}`}>{EMAIL}</a>.
        </p>
      </div>
    </section>
  );
}
