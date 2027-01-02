# Legacy Sheffield comparison redirect

Both `sheffieldmasjids.com` and `www.sheffieldmasjids.com` redirect to the same path on `masjidly.com` at Cloudflare, before the Worker handles the request. The old `/compare` page was the Sheffield comparison, but the same path on Masjidly now lists all supported cities. Redirect the old entry point straight to Sheffield without changing Masjidly's generic comparison or the rest of the domain migration.

## Cloudflare production rule

Apply the following as a [Single Redirect](https://developers.cloudflare.com/rules/url-forwarding/single-redirects/) in the `sheffieldmasjids.com` zone. Place it above the general migration rule if that rule is also a Single Redirect. Single Redirects already run before Bulk Redirects and Page Rules. Keep the existing migration rule for every other path.

```text
(http.host in {"sheffieldmasjids.com" "www.sheffieldmasjids.com"} and http.request.uri.path in {"/compare" "/compare/"})
```

- Target type: static
- Target URL: `https://masjidly.com/compare/gb/sheffield`
- Status: `308`
- Preserve query string: on (including the comparison page's `date` parameter)

The repo's Next proxy has the same exact-path fallback for requests that reach it. Deploying the Worker does not apply this Cloudflare rule or change the existing public redirect.

## Verify after the edge change

```sh
for host in sheffieldmasjids.com www.sheffieldmasjids.com; do
  curl -sSI "https://$host/compare?date=2026-12-20"
  curl -sSI "https://$host/compare/"
  curl -sSI "https://$host/compare/gb/manchester"
  curl -sSI "https://$host/faq"
done
curl -sSI "https://masjidly.com/compare"
curl -sSI "https://masjidly.com/compare/gb/sheffield?date=2026-12-20"
```

The first two paths on each old host should return one `308` directly to Sheffield, keeping the query when present. Manchester and FAQ should still redirect to their matching Masjidly paths. Both canonical comparison URLs should return `200`; the generic one lists cities and the Sheffield one renders the city's timetables. To roll back, disable only the exact-path Cloudflare rule.
