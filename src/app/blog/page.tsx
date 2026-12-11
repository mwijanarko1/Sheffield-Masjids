import { SectionIndex, sectionMetadata } from "@/components/marketing/Articles";

export const metadata = sectionMetadata("blog");
export const dynamic = "force-dynamic";

export default function BlogPage() {
  return <SectionIndex section="blog" />;
}
