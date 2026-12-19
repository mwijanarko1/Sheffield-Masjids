import type { FaqGroup } from "@/components/marketing/faqs";
import { getBaseUrl } from "@/lib/site";

/** FAQPage markup for the questions shown on the page, word for word. */
export default function FaqJsonLd({ path, groups }: { path: string; groups: FaqGroup[] }) {
  const url = new URL(path, getBaseUrl()).href;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "@id": `${url}#faq`,
    url,
    inLanguage: "en-GB",
    mainEntity: groups
      .flatMap((group) => group.items)
      .map(({ id, question, answer }) => ({
        "@type": "Question",
        "@id": `${url}#${id}`,
        name: question,
        acceptedAnswer: { "@type": "Answer", text: answer },
      })),
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
    />
  );
}
