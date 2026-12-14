import { getBaseUrl, SITE_NAME } from "@/lib/site";

export default function ArticleJsonLd({ path, title, description, published, imageSrc }: {
  path: string;
  title: string;
  description: string;
  published: string;
  imageSrc?: string;
}) {
  const baseUrl = getBaseUrl();
  const url = new URL(path, baseUrl).href;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "@id": `${url}#article`,
    url,
    mainEntityOfPage: url,
    headline: title,
    description,
    datePublished: published,
    image: imageSrc ? new URL(imageSrc, baseUrl).href : undefined,
    inLanguage: "en-GB",
    publisher: { "@type": "Organization", "@id": `${baseUrl}/#organization`, name: SITE_NAME, url: baseUrl },
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
    />
  );
}
