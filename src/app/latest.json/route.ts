// Canonical release manifest URL. This imports the single source file that
// is also served statically at /masjidly/latest.json for older app builds.
// Edit only public/masjidly/latest.json so both URLs stay in sync.
import releaseManifest from "../../../public/masjidly/latest.json";

export const dynamic = "force-static";

export function GET() {
  return Response.json(releaseManifest, {
    headers: { "Cache-Control": "public, max-age=0, must-revalidate" },
  });
}
