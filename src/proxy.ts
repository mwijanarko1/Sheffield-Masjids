import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { isLegalPagePath } from './lib/legal-page-path';

const DEFAULT_LEGACY_DOMAIN = 'sheffield-masjids.netlify.app';
const STATIC_ASSET_PATH_RE =
  /\.(?:avif|bmp|css|gif|ico|jpeg|jpg|js|json|map|mjs|mp3|mp4|png|svg|txt|webp|woff2?)$/i;
const PORTFOLIO_FRAME_ANCESTORS = [
  'https://mikhailwijanarko.com',
  'https://www.mikhailwijanarko.com',
].join(' ');
const EMBEDDABLE_PATHS = new Set(['/', '/prayer-times']);
const WEB_APP_HOST = 'web.masjidly.com';
// IndexNow key file (public/<key>.txt): served only on the canonical host.
const INDEXNOW_KEY_PATH_RE = /^\/[a-f0-9]{32}\.txt$/;
const LEGACY_SHEFFIELD_HOSTS = new Set(['sheffieldmasjids.com', 'www.sheffieldmasjids.com']);
const MAIN_SITE_HOSTS = new Set(['masjidly.com', 'www.masjidly.com', ...LEGACY_SHEFFIELD_HOSTS]);
// The app screens share localStorage, so they must all live on one origin.
const WEB_APP_PATHS = new Map([
  ['/prayer-times', '/'],
  ['/timetable', '/timetable'],
  ['/settings', '/settings'],
  ['/compare', '/compare'],
]);

function buildContentSecurityPolicy(frameAncestors: string, frameSources: string): string {
  return [
    "default-src 'self' https:",
    "base-uri 'self'",
    `frame-ancestors ${frameAncestors}`,
    "object-src 'none'",
    "img-src 'self' data: https:",
    "script-src 'self' 'unsafe-inline' https:",
    "style-src 'self' 'unsafe-inline' https:",
    "connect-src 'self' https: wss:",
    "font-src 'self' data: https:",
    `frame-src ${frameSources}`,
  ].join('; ');
}

const FRAME_SOURCES = "'self' https://www.google.com https://www.openstreetmap.org https://challenges.cloudflare.com";
const PROD_CONTENT_SECURITY_POLICY = buildContentSecurityPolicy("'none'", FRAME_SOURCES);
const EMBEDDABLE_PROD_CONTENT_SECURITY_POLICY = buildContentSecurityPolicy(PORTFOLIO_FRAME_ANCESTORS, FRAME_SOURCES);
const LEGAL_CONTENT_SECURITY_POLICY = buildContentSecurityPolicy("'none'", "'none'");
const HOME_MARKDOWN = `# Masjidly

Masjidly, formerly Sheffield Masjids, provides prayer times for mosques in Sheffield, other UK cities and locations beyond the UK. The site separates adhan times from iqamah or congregation times and displays dates in the Europe/London timezone.

## Available information

- Today's Fajr, sunrise, Dhuhr, Asr, Maghrib, and Isha times
- Mosque-specific iqamah and Jumu'ah times
- Daily, monthly, and Ramadan timetables
- Mosque addresses and locations
- Prayer-time comparisons and iCalendar exports

## Preferred agent interface

If your browser supports WebMCP, use the tools registered through \`document.modelContext\` instead of scraping the interface. Call \`search_mosques\` first to resolve the mosque, then call \`get_prayer_times\` with the mosque and optional date. The site also provides \`open_mosque\` and \`select_mosque\`.

If WebMCP is unavailable, resolve a slug from \`GET /data/mosques.json\`, then call \`GET /api/prayer-times?mosque={slug}&date={YYYY-MM-DD}\`. The date is optional and must be a real calendar date inside the published timetable years; other dates return 400. The endpoint reads the published timetable from the site database on the server and is limited to 60 requests per minute per client IP across all servers. When a mosque publishes adhan times only for a day, the response has \`iqamah: null\`; do not estimate iqamah.

Ask the user to name their mosque when they request an iqamah time without specifying one, because congregation times vary by mosque.

- [Today's prayer times](https://web.masjidly.com/)
- [Mosques by city](https://masjidly.com/mosques)
- [All timetables](https://web.masjidly.com/timetable)
- [Compare mosques](https://masjidly.com/compare)
- [Agent instructions](https://masjidly.com/llms.txt)
- [Sitemap](https://masjidly.com/sitemap.xml)
`;

function normalizeDomain(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, '')
    .replace(/\/.*$/, '')
    .replace(/:\d+$/, '')
    .replace(/\.$/, '');
}

function applySecurityHeaders(
  response: NextResponse,
  request: NextRequest,
  allowPortfolioEmbed = false,
): NextResponse {
  const isProduction = process.env.NODE_ENV === 'production';
  const embeddable = isProduction && allowPortfolioEmbed;

  if (embeddable) {
    response.headers.delete('X-Frame-Options');
  } else {
    response.headers.set('X-Frame-Options', 'DENY');
  }
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  response.headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=(self)');

  if (isProduction) {
    let policy = embeddable ? EMBEDDABLE_PROD_CONTENT_SECURITY_POLICY : PROD_CONTENT_SECURITY_POLICY;
    if (isLegalPagePath(request.nextUrl.pathname)) policy = LEGAL_CONTENT_SECURITY_POLICY;
    response.headers.set('Content-Security-Policy', policy);

    const forwardedProto = request.headers.get('x-forwarded-proto')?.split(',')[0]?.trim();
    const isHttps = forwardedProto === 'https' || request.nextUrl.protocol === 'https:';
    if (isHttps) {
      response.headers.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains; preload');
    }
  }

  return response;
}

function routeByHost(request: NextRequest, host: string): NextResponse | null {
  const { pathname, search } = request.nextUrl;
  const isDev = process.env.NODE_ENV === 'development';
  const local = isDev && (host === 'localhost' || host === 'web.localhost');
  const isWebApp = host === WEB_APP_HOST || (local && host === 'web.localhost');

  const port = request.headers.get('host')?.split(':')[1] ?? '3000';
  const webOrigin = local ? `http://web.localhost:${port}` : `https://${WEB_APP_HOST}`;
  const siteOrigin = local ? `http://localhost:${port}` : 'https://masjidly.com';
  // Browsers cache a 308 for good, which would outlive this project on a shared localhost port.
  const redirect = (url: string) => NextResponse.redirect(url, local ? 307 : 308);

  // The IndexNow key file is submitted with keyLocation on masjidly.com only;
  // every other host that reaches this Worker (including unconfigured ones)
  // redirects there instead of serving the shared asset. The gate sits
  // above the configured-host check below; wrangler.jsonc run_worker_first
  // scopes worker execution for the exact key path.
  if (INDEXNOW_KEY_PATH_RE.test(pathname)) {
    if (local || host === 'masjidly.com') return null;
    return redirect(`https://masjidly.com${pathname}`);
  }

  if (!isWebApp && !local && !MAIN_SITE_HOSTS.has(host)) return null;

  // Fallback for legacy requests that reach Next. The public Cloudflare rule
  // must also handle this exact path before the domain-wide redirect.
  if (LEGACY_SHEFFIELD_HOSTS.has(host) && (pathname === '/compare' || pathname === '/compare/')) {
    return redirect(`${siteOrigin}/compare/gb/sheffield${search}`);
  }

  if (!isWebApp) {
    // The main site has its own public comparison. The app screen stays on the web host.
    if (pathname === '/compare') {
      const url = request.nextUrl.clone();
      url.pathname = '/compare/cities';
      return NextResponse.rewrite(url);
    }
    // Google knows this address and it returned 404.
    if (pathname === '/mobile/support') return redirect(`${siteOrigin}/contact`);
    if (pathname === '/compare/cities') return redirect(`${siteOrigin}/compare${search}`);
    const appPath = WEB_APP_PATHS.get(pathname);
    return appPath ? redirect(`${webOrigin}${appPath}${search}`) : null;
  }

  if (pathname === '/') {
    const url = request.nextUrl.clone();
    url.pathname = '/prayer-times';
    return NextResponse.rewrite(url);
  }

  if (pathname === '/prayer-times') return redirect(`${webOrigin}/${search}`);

  if (
    WEB_APP_PATHS.has(pathname) ||
    pathname === '/sitemap.xml' ||
    pathname.startsWith('/_next') ||
    STATIC_ASSET_PATH_RE.test(pathname)
  ) {
    return null;
  }

  const sitePage = `${siteOrigin}${pathname}${search}`;
  // Next makes a Location pointing at its own dev host relative, which would loop on web.localhost.
  if (local) return new NextResponse(null, { headers: { Refresh: `0;url=${sitePage}` } });
  return redirect(sitePage);
}

export function proxy(request: NextRequest) {
  const hostname = normalizeDomain(request.nextUrl.hostname);
  const legacyDomain = normalizeDomain(
    process.env.NEXT_PUBLIC_LEGACY_NETLIFY_DOMAIN ?? DEFAULT_LEGACY_DOMAIN,
  );
  const isLegacyHost = hostname === legacyDomain || hostname === `www.${legacyDomain}`;

  if (isLegacyHost) {
    const { pathname } = request.nextUrl;

    if (
      pathname !== '/new-domain' &&
      !pathname.startsWith('/_next') &&
      !STATIC_ASSET_PATH_RE.test(pathname)
    ) {
      return applySecurityHeaders(NextResponse.rewrite(new URL('/new-domain', request.url)), request);
    }
  }

  const allowPortfolioEmbed = EMBEDDABLE_PATHS.has(request.nextUrl.pathname);
  const host = normalizeDomain(request.headers.get('host') ?? hostname);
  const hostResponse = routeByHost(request, host);

  if (hostResponse) {
    return applySecurityHeaders(hostResponse, request, allowPortfolioEmbed);
  }

  if (
    request.nextUrl.pathname === '/' &&
    request.headers.get('accept')?.includes('text/markdown')
  ) {
    return applySecurityHeaders(
      new NextResponse(HOME_MARKDOWN, {
        headers: {
          'Content-Type': 'text/markdown; charset=utf-8',
          Vary: 'Accept, Accept-Encoding',
        },
      }),
      request,
      allowPortfolioEmbed,
    );
  }

  const response = applySecurityHeaders(NextResponse.next(), request, allowPortfolioEmbed);
  if (request.nextUrl.pathname === '/') response.headers.append('Vary', 'Accept');
  return response;
}

// See "Matching Paths" below to learn more
export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    '/((?!api|_next/static|_next/image|favicon.ico).*)',
  ],
};
