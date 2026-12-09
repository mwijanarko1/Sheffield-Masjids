import { notFound } from "next/navigation";
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

const NOT_FOUND_MARKDOWN = `# Page not found

The requested Sheffield Masjids page does not exist.

- [Today's prayer times](https://masjidly.com/)
- [Mosque timetables](https://masjidly.com/timetable)
- [Compare mosques](https://masjidly.com/compare)
- [Agent instructions](https://masjidly.com/llms.txt)
- [Sitemap](https://masjidly.com/sitemap.xml)
`;

export function GET(request: NextRequest) {
  if (request.headers.get("accept")?.includes("text/markdown")) {
    return new NextResponse(NOT_FOUND_MARKDOWN, {
      status: 404,
      headers: {
        "Content-Type": "text/markdown; charset=utf-8",
        Vary: "Accept, Accept-Encoding",
      },
    });
  }

  notFound();
}
