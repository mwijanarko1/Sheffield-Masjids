import type { ReactNode } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ArticleJsonLd from "@/components/ArticleJsonLd";
import { SECTIONS, type ArticleImage, type ArticleTopic, type SectionName } from "@/content/articles";
import { ArticleSources } from "@/content/articles/source-reference";
import { getArticle, getArticles, type PublishedArticle } from "@/lib/articles";
import ArticleContents from "./ArticleContents";
import ArticleIndex, { type IndexGroup, type IndexRow } from "./ArticleIndex";
import BlogArticleBody from "./BlogArticleBody";
import { PageHead, SkyPage } from "./PageShells";
import styles from "./pages.module.css";

const monthName = new Intl.DateTimeFormat("en-GB", { month: "long", timeZone: "UTC" });
const ordinal = new Intl.PluralRules("en-GB", { type: "ordinal" });
const SUFFIXES = new Map<Intl.LDMLPluralRule, string>([["one", "st"], ["two", "nd"], ["few", "rd"]]);

/** "December 1st, 2026" */
function articleDate(iso: string) {
  const date = new Date(iso);
  const day = date.getUTCDate();
  return `${monthName.format(date)} ${day}${SUFFIXES.get(ordinal.select(day)) ?? "th"}, ${date.getUTCFullYear()}`;
}

/** "CC BY-SA 4.0" or "CC0 1.0" to the licence text. */
function licenceUrl(licence: string) {
  const match = licence.match(/^CC (BY(?:-SA)?) (\d\.\d)/);
  return match
    ? `https://creativecommons.org/licenses/${match[1].toLowerCase()}/${match[2]}/`
    : "https://creativecommons.org/publicdomain/zero/1.0/";
}

export function CoverImage({ image }: { image: ArticleImage }) {
  return (
    <figure className={styles.cover}>
      <img src={image.src} alt={image.alt} width={image.width} height={image.height} />
      <figcaption>
        <a href={image.sourceUrl} target="_blank" rel="noopener noreferrer">
          Photo{image.creator ? ` by ${image.creator}` : ""}
        </a>
        , cropped.{" "}
        <a href={licenceUrl(image.license)} target="_blank" rel="noopener noreferrer">
          {image.license}
        </a>
      </figcaption>
    </figure>
  );
}

/** The layout every resource reads in: a title, then one column of text, with an optional rail beside it. */
export function ArticleLayout({
  title,
  lead,
  backHref,
  backLabel,
  aside,
  children,
}: {
  title: string;
  lead?: string;
  backHref?: string;
  backLabel?: string;
  aside?: ReactNode;
  children: ReactNode;
}) {
  return (
    <SkyPage sky="isha">
      <PageHead
        title={title}
        backHref={backHref}
        backLabel={backLabel}
        below={lead ? <p className={styles.lead}>{lead}</p> : null}
        sky="isha"
        compact
      />
      <div data-sky="isha" className={aside ? styles.post : undefined}>
        {/* First, so the keyboard reaches the contents before the text they skip through. */}
        {aside}
        <article className={styles.article}>{children}</article>
      </div>
    </SkyPage>
  );
}

export function ArticleRows({ section, articles }: { section: SectionName; articles: PublishedArticle[] }) {
  return (
    <ul className={styles.rows}>
      {articles.map((article) => (
        <li key={article.slug} className={article.image ? styles.withThumb : undefined}>
          {article.image ? (
            <img className={styles.thumb} src={article.image.src} alt="" width={160} height={90} loading="lazy" />
          ) : null}
          <p className={styles.rowName}>
            <Link href={`${SECTIONS[section].path}/${article.slug}`} prefetch={false}>
              {article.title}
              <small>{article.description}</small>
            </Link>
          </p>
        </li>
      ))}
    </ul>
  );
}

export function sectionMetadata(section: SectionName): Metadata {
  const { path, title, description } = SECTIONS[section];
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { title, description, url: path, type: "website" },
  };
}

/** The section's posts under its topics, with any post no topic claims last under "More". */
function groupByTopic(articles: PublishedArticle[], topics: ArticleTopic[]): IndexGroup[] {
  const rows = articles.map(({ slug, title, description, image }): IndexRow => ({
    slug,
    title,
    description,
    imageSrc: image?.src,
  }));
  const rowsBySlug = new Map(rows.map((row) => [row.slug, row]));
  const claimed = new Set(topics.flatMap((topic) => topic.slugs));
  const groups = topics.map((topic) => ({
    id: topic.id,
    title: topic.title,
    rows: topic.slugs.flatMap((slug) => {
      const row = rowsBySlug.get(slug);
      return row ? [row] : [];
    }),
  }));
  groups.push({ id: "more", title: "More", rows: rows.filter((row) => !claimed.has(row.slug)) });
  return groups.filter((group) => group.rows.length > 0);
}

export async function SectionIndex({ section }: { section: SectionName }) {
  const { path, title, description, topics }: { path: string; title: string; description: string; topics?: ArticleTopic[] } =
    SECTIONS[section];
  const articles = await getArticles(section);
  return (
    <SkyPage sky="isha">
      <PageHead title={title} below={<p className={styles.lead}>{description}</p>} sky="isha" compact />
      <div data-sky="isha" className={styles.section}>
        {topics ? (
          <ArticleIndex basePath={path} groups={groupByTopic(articles, topics)} />
        ) : (
          <ArticleRows section={section} articles={articles} />
        )}
      </div>
    </SkyPage>
  );
}

export async function articleMetadata(section: SectionName, slug: string): Promise<Metadata> {
  const article = await getArticle(section, slug);
  if (!article) return {};
  const { title, description, published, image } = article;
  const url = `${SECTIONS[section].path}/${slug}`;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      type: "article",
      publishedTime: published,
      images: image ? [{ url: image.src, width: image.width, height: image.height, alt: image.alt }] : undefined,
    },
  };
}

export async function ArticlePage({ section, slug }: { section: SectionName; slug: string }) {
  const article = await getArticle(section, slug);
  if (!article) notFound();
  const { path, title: sectionTitle } = SECTIONS[section];

  return (
    <ArticleLayout
      key={slug}
      title={article.title}
      lead={article.description}
      backHref={path}
      backLabel={sectionTitle}
      aside={<ArticleContents />}
    >
      {article.image ? <CoverImage image={article.image} /> : null}
      {section === "blog" ? (
        <BlogArticleBody content={article.content} />
      ) : "html" in article.content ? (
        <div className={styles.body} dangerouslySetInnerHTML={{ __html: article.content.html }} />
      ) : (
        <div className={styles.body}>{article.content.node}</div>
      )}
      {article.sources?.length ? <ArticleSources sources={article.sources} /> : null}
      <p>
        Published <time dateTime={article.published}>{articleDate(article.published)}</time>
      </p>
      {section === "blog" ? (
        <ArticleJsonLd
          path={`${path}/${slug}`}
          title={article.title}
          description={article.description}
          published={article.published}
          imageSrc={article.image?.src}
        />
      ) : null}
    </ArticleLayout>
  );
}
