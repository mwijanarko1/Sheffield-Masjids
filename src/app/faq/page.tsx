import { Fragment } from "react";
import type { Metadata } from "next";
import { ArticleLayout } from "@/components/marketing/Articles";
import { FAQS } from "@/components/marketing/faqs";

const title = "Prayer Times and Masjidly App FAQs";
const description =
  "Where Masjidly gets mosque prayer times, what iqamah means, why jamaat times differ between mosques, and how to report a wrong time.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/faq" },
  openGraph: { title, description, url: "/faq", type: "website" },
};

export default function FaqPage() {
  return (
    <ArticleLayout title="Frequently asked questions">
      {FAQS.map(({ question, answer }) => (
        <Fragment key={question}>
          <h2>{question}</h2>
          <p>{answer}</p>
        </Fragment>
      ))}
    </ArticleLayout>
  );
}
