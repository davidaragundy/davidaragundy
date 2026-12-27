import type { Metadata } from "next";

import { BreadcrumbJsonLd } from "@/shared/components/breadcrumb-json-ld";
import { JsonLd } from "@/shared/components/json-ld";
import {
  AUTHOR_NAME,
  BASE_URL,
  PROJECTS_TAGLINE,
  PROJECTS_TITLE,
  RSS_ALTERNATE,
  SITE_LOCALE,
  SITE_NAME,
  X_HANDLE,
} from "@/shared/constants/app";
import { PERSON_REFERENCE, WEBSITE_ID } from "@/shared/constants/schema";

import { projects } from "@/features/projects/data/projects";
import { Projects } from "@/features/projects/components/projects";

const projectNames = new Intl.ListFormat("en").format(
  projects.map(({ name }) => name),
);

const PROJECTS_DESCRIPTION = `Projects by ${AUTHOR_NAME}, including ${projectNames}, with links to the live sites and source code.`;

export const metadata: Metadata = {
  title: PROJECTS_TITLE,
  description: PROJECTS_DESCRIPTION,
  alternates: { canonical: "/projects", types: RSS_ALTERNATE },
  openGraph: {
    title: PROJECTS_TITLE,
    description: PROJECTS_DESCRIPTION,
    type: "website",
    url: "/projects",
    siteName: SITE_NAME,
    locale: SITE_LOCALE,
  },
  twitter: {
    card: "summary_large_image",
    title: PROJECTS_TITLE,
    description: PROJECTS_DESCRIPTION,
    site: X_HANDLE,
    creator: X_HANDLE,
  },
};

export default function Page() {
  return (
    <section className="flex flex-col gap-10">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: PROJECTS_TITLE,
          description: PROJECTS_DESCRIPTION,
          url: `${BASE_URL}/projects`,
          isPartOf: { "@id": WEBSITE_ID },
          author: PERSON_REFERENCE,
          mainEntity: {
            "@type": "ItemList",
            itemListElement: projects.map(
              ({ name, url, description }, index) => ({
                "@type": "ListItem",
                position: index + 1,
                item: { "@type": "WebSite", name, url, description },
              }),
            ),
          },
        }}
      />
      <BreadcrumbJsonLd
        items={[
          { name: "Home", path: "/" },
          { name: PROJECTS_TITLE, path: "/projects" },
        ]}
      />

      <header className="flex flex-col gap-3">
        {/* Google titles its links from the h1, so keep the plain name there. */}
        <h1 className="sr-only">{PROJECTS_TITLE}</h1>

        <p className="title text-4xl leading-[1.1] font-[450] tracking-[-0.06em] md:text-5xl">
          the proof, or the wreckage
        </p>

        <p className="text-muted-foreground max-w-xl">{PROJECTS_TAGLINE}</p>
      </header>

      {/* data-nosnippet: Google was using card text to describe this page. */}
      <div data-nosnippet>
        <Projects />
      </div>
    </section>
  );
}
