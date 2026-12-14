/**
 * The site inserts article HTML as is and puts slugs and dates into the sitemap,
 * so only plain article markup and well formed values are accepted.
 */
const ALLOWED_TAG =
  /<\/?(?:p|h2|h3|ul|ol|li|a|blockquote|strong|em|span|br)(?: (?:href="(?:\/|#|https:\/\/|mailto:)[^"<>]*"|(?:target|rel|lang|dir)="[^"<>]*"))*\/?>/g;
const ARTICLE_ACTION =
  /<p class="article-actions">|<a class="article-action" href="(?:\/(?!\/)|https:\/\/)[^"<>]*">/g;
const COMPARISON_TAG =
  /<table class="article-comparison">|<figure class="article-screenshot">|<\/?(?:caption|thead|tbody|tr|td|figcaption)>|<\/(?:table|figure|th)>|<th scope="(?:col|row)">/g;
const SCREENSHOT =
  /<img src="\/masjidly\/[a-z0-9-]+\.(?:webp|png)" alt="[^"<>]+" width="[1-9]\d*" height="[1-9]\d*" loading="lazy"\s*\/?>/g;

export function assertPublishable({ slug, published, html }: { slug: string; published: string; html: string }): void {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
    throw new Error(`Article slug must be lowercase words joined by hyphens: ${slug}`);
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(published) || Number.isNaN(Date.parse(published))) {
    throw new Error(`Article date must be YYYY-MM-DD: ${published}`);
  }
  const text = html
    .replace(ARTICLE_ACTION, "")
    .replace(COMPARISON_TAG, "")
    .replace(SCREENSHOT, "")
    .replace(ALLOWED_TAG, "");
  if (text.includes("<")) {
    throw new Error(`Article ${slug} has a tag or attribute that is not allowed`);
  }
}
