import { notFound } from "next/navigation";

// The last ten nights checklist is not published. This route stays as a 404 so
// old external links dead-end cleanly instead of 500ing on missing data.
export default function LastTenPage() {
  notFound();
}
