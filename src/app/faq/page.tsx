import { Fragment } from "react";
import type { Metadata } from "next";
import FaqJsonLd from "@/components/FaqJsonLd";
import ArticleContents from "@/components/marketing/ArticleContents";
import { ArticleLayout } from "@/components/marketing/Articles";
import { FaqLinks, getFaqGroups, getFaqStats } from "@/components/marketing/faqs";
import { getMosques } from "@/lib/mosques";
import { pageMetadata } from "@/lib/page-metadata";

const title = "Prayer Times and Masjidly App FAQs";
const description =
  "Where Masjidly gets mosque prayer times, what iqamah means, how to compare jamaat and Jumu'ah times across mosques in your city, and what the free app does.";

export const metadata: Metadata = pageMetadata(title, description, "/faq");

export default async function FaqPage() {
  const groups = getFaqGroups(getFaqStats(await getMosques()));

  return (
    <>
      <FaqJsonLd path="/faq" groups={groups} />
      <ArticleLayout
        title="Frequently asked questions"
        lead="Short answers about Masjidly, the mosque timetables it shows, and how to compare mosques in your city."
        aside={<ArticleContents />}
      >
        {groups.map((group) => (
          <Fragment key={group.id}>
            <h2 id={group.id}>{group.title}</h2>
            {group.items.map(({ id, question, answer, links }) => (
              <Fragment key={id}>
                <h3 id={id}>{question}</h3>
                <p>{answer}</p>
                <FaqLinks links={links} />
              </Fragment>
            ))}
          </Fragment>
        ))}
      </ArticleLayout>
    </>
  );
}
