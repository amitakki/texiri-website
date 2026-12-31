import { jsonLd } from "@/lib/json-ld";
import { ORG_ID, SITE_URL, WEBSITE_ID } from "@/lib/site";

type PageType = "WebPage" | "AboutPage" | "ContactPage" | "CollectionPage";

/**
 * Structured data that says what kind of page this is, and ties it to the site and the one Organization
 * (lib/site.ts). Keep name and description the same as the page's metadata.
 */
export function PageJsonLd({ type = "WebPage", name, description, path }: { type?: PageType; name: string; description: string; path: string }) {
  const data = {
    "@context": "https://schema.org",
    "@type": type,
    "@id": `${SITE_URL}${path}#webpage`,
    url: `${SITE_URL}${path}`,
    name,
    description,
    inLanguage: "en-GB",
    isPartOf: { "@id": WEBSITE_ID },
    about: { "@id": ORG_ID },
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(data) }} />;
}
