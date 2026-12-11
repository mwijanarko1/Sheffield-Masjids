import { ArticlePage, articleMetadata } from "@/components/marketing/Articles";

type Props = { params: Promise<{ slug: string }> };

// Posts come from Convex, so a new one needs no deploy.
export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: Props) {
  return articleMetadata("blog", (await params).slug);
}

export default async function BlogArticlePage({ params }: Props) {
  return <ArticlePage section="blog" slug={(await params).slug} />;
}
