import { SectionIndex, sectionMetadata } from "@/components/marketing/Articles";

export const metadata = sectionMetadata("how-to");
export const dynamic = "force-dynamic";

export default function HowToPage() {
  return <SectionIndex section="how-to" />;
}
