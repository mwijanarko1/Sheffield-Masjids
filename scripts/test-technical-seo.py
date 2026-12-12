"""Run against repo-only Next: python3 scripts/test-technical-seo.py PORT [APEX WEB]."""

from collections import Counter
from html.parser import HTMLParser
from http.client import HTTPConnection
import json
from sys import argv
from urllib.parse import urlsplit
from xml.etree import ElementTree


class Page(HTMLParser):
    def __init__(self, html):
        super().__init__()
        self.elements = []
        self.text = []
        self.title = []
        self.in_title = False
        self.invisible = []
        self.feed(html)

    def handle_starttag(self, tag, attributes):
        attrs = dict(attributes)
        if tag == 'title':
            self.in_title = True
        hidden = bool(self.invisible and self.invisible[-1][1]) or (
            'hidden' in attrs or attrs.get('aria-hidden') == 'true' or
            tag in {'script', 'style', 'template', 'noscript'}
        )
        if not hidden:
            self.elements.append((tag, attrs))
        if tag not in {'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'param', 'source', 'track', 'wbr'}:
            self.invisible.append((tag, hidden))

    def handle_endtag(self, tag):
        if tag == 'title':
            self.in_title = False
        for index in range(len(self.invisible) - 1, -1, -1):
            if self.invisible[index][0] == tag:
                del self.invisible[index:]
                break

    def handle_data(self, data):
        if self.in_title:
            self.title.append(data)
        if not (self.invisible and self.invisible[-1][1]):
            self.text.append(data)


port = int(argv[1])
apex, web = argv[2:] if len(argv) > 2 else (f'localhost:{port}', f'web.localhost:{port}')
suffix = '/ramadan-timetable'
published = f'/mosques/muslim-welfare-house{suffix}'
unpublished = [f'/mosques/{slug}{suffix}' for slug in ('didsbury-mosque', 'east-london-mosque')]
failed = []


def check(condition, message):
    print(f'{"PASS" if condition else "FAIL"}: {message}', flush=True)
    if not condition:
        failed.append(message)


def fetch(host, path):
    connection = HTTPConnection('localhost', port, timeout=20)
    try:
        connection.request('GET', path, headers={'Host': host, 'Accept': '*/*'})
        response = connection.getresponse()
        return response.status, response.getheader('Content-Type') or '', response.read().decode()
    finally:
        connection.close()


def page(host, path):
    status, content_type, body = fetch(host, path)
    check(status == 200 and 'text/html' in content_type, f'{host}{path}: HTTP {status} {content_type}')
    return Page(body)


def sitemap(host):
    status, content_type, robots = fetch(host, '/robots.txt')
    advertised = [line.split(':', 1)[1].strip() for line in robots.splitlines() if line.lower().startswith('sitemap:')]
    check(status == 200 and 'text/plain' in content_type and len(advertised) == 1 and
          urlsplit(advertised[0]).netloc == host, f'{host}/robots.txt advertises its own sitemap: {advertised}')
    sitemap_path = urlsplit(advertised[0]).path if advertised else '/sitemap.xml'
    status, content_type, xml = fetch(host, sitemap_path)
    if status != 200 or 'xml' not in content_type:
        check(False, f'{host}{sitemap_path}: expected XML, got HTTP {status} {content_type}')
        return set()
    locations = [node.text for node in ElementTree.fromstring(xml).iter('{http://www.sitemaps.org/schemas/sitemap/0.9}loc')]
    check(bool(locations) and {urlsplit(url).netloc for url in locations} == {host},
          f'{host}{sitemap_path} lists only its own host ({len(locations)} URLs)')
    return {urlsplit(url).path for url in locations}


apex_urls, web_urls = sitemap(apex), sitemap(web)
check(published in apex_urls and not any(path in apex_urls for path in unpublished),
      'apex sitemap includes the published Ramadan timetable and excludes both empty examples')
check('/timetable' in web_urls and '/settings' not in web_urls,
      'web sitemap includes the timetable and excludes settings')

for path in unpublished:
    status, _, _ = fetch(apex, path)
    check(status == 404, f'{path}: expected 404, got {status}')

ramadan = page(apex, published)
row_text = ' '.join(' '.join(ramadan.text).split())
check('18 Feb' in row_text and '5:27am' in row_text and
      any(tag == 'time' and attrs.get('datetime') == '05:27' for tag, attrs in ramadan.elements),
      'published Ramadan date and Fajr time exist in accessible source HTML')
hub = page(apex, '/ramadan/timetables')
links = {attrs.get('href') for tag, attrs in hub.elements if tag == 'a'}
check(published in links and links.isdisjoint(unpublished), 'Ramadan hub links to the published timetable, not either empty one')

timetable = page(web, '/timetable')
check(sum(tag == 'h1' for tag, _ in timetable.elements) == 1, 'web timetable has one accessible H1 in source HTML')
check(any(tag == 'a' and urlsplit(attrs.get('href', '')).path == '/mosques' for tag, attrs in timetable.elements),
      'web timetable has a crawlable link to the mosque directory')
settings = page(web, '/settings')
check(any(tag == 'meta' and attrs.get('name') == 'robots' and 'noindex' in attrs.get('content', '') for tag, attrs in settings.elements),
      'web settings declares noindex')

for host, path, expected_title, scope_words in [
    (apex, '/', 'Masjidly | Prayer Times from Your Local Masjid', 'your local masjid'),
    (web, '/', 'Mosque Prayer Times Today | Masjidly', 'around the world'),
    (web, '/timetable', 'Mosque Prayer Timetables | Masjidly', 'your mosque'),
    (web, '/compare', 'Compare Mosque Prayer Times | Masjidly', 'mosques'),
    (apex, '/mosques/east-london-mosque', 'East London Mosque Prayer Times in London | Masjidly', 'in London'),
    (apex, '/mosques/dubai-mosques', 'Dubai Prayer Times | Masjidly', 'United Arab Emirates'),
]:
    result = page(host, path)
    meta = {attrs.get('name') or attrs.get('property'): attrs.get('content', '')
            for tag, attrs in result.elements if tag == 'meta'}
    title = ''.join(result.title)
    description = meta.get('description', '')
    check(title == expected_title and meta.get('og:title') == title and meta.get('twitter:title') == title,
          f'{host}{path} uses the expected Masjidly tab and share title: {title!r}')
    check(scope_words in description and meta.get('og:description') == description and
          meta.get('twitter:description') == description and meta.get('og:site_name') == 'Masjidly' and
          'Sheffield' not in description, f'{host}{path} has consistent, correctly scoped web and share descriptions')
    check('keywords' not in meta, f'{host}{path} omits the obsolete meta keywords tag')

status, content_type, _ = fetch(apex, '/llms.txt')
check(status == 200 and 'text/plain' in content_type, 'Masjidly agent documentation remains available')

store_urls = {
    'apps.apple.com': 'https://apps.apple.com/app/id6767841833',
    'play.google.com': 'https://play.google.com/store/apps/details?id=com.mikhailspeaks.masjidly',
}
homepage = page(apex, '/')
store_links = Counter(attrs['href'] for tag, attrs in homepage.elements if tag == 'a' and
                      urlsplit(attrs.get('href', '')).hostname in store_urls)
check(set(store_links) == set(store_urls.values()) and all(count >= 2 for count in store_links.values()),
      f'all homepage download buttons link to neutral storefronts: {dict(store_links)}')

manifests = {}
for path in ['/latest.json', '/masjidly/latest.json']:
    status, content_type, body = fetch(apex, path)
    valid_response = status == 200 and 'application/json' in content_type and len(body) < 4096
    check(valid_response, f'{path} serves JSON directly: HTTP {status} {content_type}')
    if valid_response:
        manifests[path] = json.loads(body)

if len(manifests) == 2:
    manifest = manifests['/latest.json']
    check(manifest == manifests['/masjidly/latest.json'], 'both release manifest URLs serve the same data')
    check(manifest['ios']['appStoreUrl'] == store_urls['apps.apple.com'] and
          manifest['android']['url'] == store_urls['play.google.com'],
          'app update links use the same neutral storefronts as the website')

raise SystemExit(bool(failed))
