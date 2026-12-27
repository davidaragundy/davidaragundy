import { JsonLd } from "@/shared/components/json-ld";
import { BASE_URL } from "@/shared/constants/app";

export const BreadcrumbJsonLd = ({
  items,
}: {
  items: { name: string; path: string }[];
}) => (
  <JsonLd
    data={{
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: items.map(({ name, path }, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name,
        item: new URL(path, BASE_URL).href,
      })),
    }}
  />
);
