import type { MetadataRoute } from "next";
import { getMosques } from "@/lib/mosques";
import { getBaseUrl, MASJIDLY_WEB_APP_URL } from "@/lib/site";
import { getMosqueCities, isCityCalendar } from "@/lib/mosque-cities";
import { SECTIONS } from "@/content/articles";
import { getArticles } from "@/lib/articles";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = getBaseUrl();
  const mosques = await getMosques();
  const sections = await Promise.all(
    (["blog", "how-to"] as const).map(async (name) => ({
      path: SECTIONS[name].path,
      articles: await getArticles(name),
    })),
  );

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: `${baseUrl}/`,
      changeFrequency: "daily",
      priority: 1,
    },
    {
      url: `${MASJIDLY_WEB_APP_URL}/`,
      changeFrequency: "daily",
      priority: 0.95,
    },
    {
      url: `${baseUrl}/qibla`,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${baseUrl}/ramadan`,
      changeFrequency: "weekly",
      priority: 0.7,
    },
    {
      url: `${baseUrl}/ramadan/timetables`,
      changeFrequency: "weekly",
      priority: 0.6,
    },
    ...sections.flatMap(({ path, articles }) => [
      { url: `${baseUrl}${path}`, changeFrequency: "weekly" as const, priority: 0.6 },
      ...articles.map((article) => ({
        url: `${baseUrl}${path}/${article.slug}`,
        lastModified: article.published,
        changeFrequency: "monthly" as const,
        priority: 0.6,
      })),
    ]),
    {
      url: `${baseUrl}/faq`,
      changeFrequency: "monthly",
      priority: 0.5,
    },
    {
      url: `${MASJIDLY_WEB_APP_URL}/compare`,
      changeFrequency: "daily",
      priority: 0.8,
    },
    {
      url: `${MASJIDLY_WEB_APP_URL}/timetable`,
      changeFrequency: "daily",
      priority: 0.85,
    },
    {
      url: `${baseUrl}/about`,
      changeFrequency: "monthly",
      priority: 0.5,
    },
    {
      url: `${baseUrl}/contact`,
      changeFrequency: "monthly",
      priority: 0.5,
    },
    {
      url: `${baseUrl}/privacy`,
      changeFrequency: "monthly",
      priority: 0.3,
    },
    {
      url: `${baseUrl}/terms`,
      changeFrequency: "monthly",
      priority: 0.3,
    },
    {
      url: `${baseUrl}/masjidly/terms`,
      changeFrequency: "monthly",
      priority: 0.3,
    },
    {
      url: `${baseUrl}/masjidly/privacy`,
      changeFrequency: "monthly",
      priority: 0.3,
    },
  ];

  const mosqueRoutes: MetadataRoute.Sitemap = mosques.flatMap((mosque) => {
    const routes: MetadataRoute.Sitemap = [
      {
        url: `${baseUrl}/mosques/${mosque.slug}`,
        changeFrequency: "daily" as const,
        priority: 0.9,
      },
    ];
    // City calendars publish no separate Ramadan timetable.
    if (!isCityCalendar(mosque)) {
      routes.push({
        url: `${baseUrl}/mosques/${mosque.slug}/ramadan-timetable`,
        changeFrequency: "monthly" as const,
        priority: 0.6,
      });
    }
    return routes;
  });

  const cityRoutes: MetadataRoute.Sitemap = getMosqueCities(mosques).map((city) => ({
    url: `${baseUrl}${city.href}`,
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  return [...staticRoutes, { url: `${baseUrl}/mosques`, changeFrequency: "weekly", priority: 0.9 }, ...cityRoutes, ...mosqueRoutes];
}
