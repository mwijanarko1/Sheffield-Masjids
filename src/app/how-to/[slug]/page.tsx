import { ArticlePage, articleMetadata } from "@/components/marketing/Articles";

type Props = { params: Promise<{ slug: string }> };

// Posts come from Convex, so a new one needs no deploy.
export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: Props) {
  return articleMetadata("how-to", (await params).slug);
}

export default async function HowToArticlePage({ params }: Props) {
  return <ArticlePage section="how-to" slug={(await params).slug} />;
}
