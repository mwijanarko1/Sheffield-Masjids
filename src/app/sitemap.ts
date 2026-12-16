import type { MetadataRoute } from "next";
import { getMosques } from "@/lib/mosques";
import { getBaseUrl, MASJIDLY_WEB_APP_URL } from "@/lib/site";
import { getCompareCities, getMosqueCities } from "@/lib/mosque-cities";
import { getCrawlOrigin } from "@/lib/crawl-origin";
import { listPublishedRamadanTimetables } from "@/lib/published-ramadan";
import { SECTIONS } from "@/content/articles";
import { getArticles } from "@/lib/articles";

export const dynamic = "force-dynamic";

const WEB_APP_ROUTES: MetadataRoute.Sitemap = [
  {
    url: `${MASJIDLY_WEB_APP_URL}/`,
    changeFrequency: "daily",
    priority: 0.95,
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
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if ((await getCrawlOrigin()) === MASJIDLY_WEB_APP_URL) return WEB_APP_ROUTES;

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
      url: `${baseUrl}/whats-new`,
      changeFrequency: "monthly",
      priority: 0.5,
    },
    {
      url: `${baseUrl}/faq`,
      changeFrequency: "monthly",
      priority: 0.5,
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

  const mosqueRoutes: MetadataRoute.Sitemap = mosques.map((mosque) => ({
    url: `${baseUrl}/mosques/${mosque.slug}`,
    changeFrequency: "daily",
    priority: 0.9,
  }));

  const ramadanRoutes: MetadataRoute.Sitemap = (await listPublishedRamadanTimetables()).map(({ mosque }) => ({
    url: `${baseUrl}/mosques/${mosque.slug}/ramadan-timetable`,
    changeFrequency: "monthly",
    priority: 0.6,
  }));

  const cityRoutes: MetadataRoute.Sitemap = getMosqueCities(mosques).map((city) => ({
    url: `${baseUrl}${city.href}`,
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  const compareRoutes: MetadataRoute.Sitemap = ["/compare", ...getCompareCities(mosques).map((city) => city.href)].map(
    (href) => ({ url: `${baseUrl}${href}`, changeFrequency: "daily", priority: 0.8 }),
  );

  return [...staticRoutes, ...compareRoutes, { url: `${baseUrl}/mosques`, changeFrequency: "weekly", priority: 0.9 }, ...cityRoutes, ...mosqueRoutes, ...ramadanRoutes];
}
