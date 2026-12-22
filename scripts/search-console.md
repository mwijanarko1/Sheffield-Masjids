# Google Search Console API — masjidly.com

Direct repo-local access to `sc-domain:masjidly.com` data via the
[Search Console API](https://developers.google.com/webmaster-tools/about),
so audits and scripts no longer depend on the Treg connector.

- Client: `scripts/search-console.py` (Python 3, stdlib only — no `npm`/`npx`, no pip installs)
- Property: `sc-domain:masjidly.com` (domain property, added 10 Dec 2026)
- Account: the **Mikhail Speaks** Google account (`mikhailspeaks@gmail.com`), which
  owns the property. Treg's connected account confirms `siteOwner` permission on it.
- Scope: `https://www.googleapis.com/auth/webmasters.readonly` (read-only)

## One-time setup — Option A: service account (recommended)

Browser steps only you can do, signed in as the Mikhail Speaks account. ~3 minutes.

1. **Google Cloud project.** Open
   [console.cloud.google.com](https://console.cloud.google.com/) and create (or reuse)
   a project, e.g. `masjidly-search-console`. Any project under the account works;
   API quotas are per-project.
2. **Enable the API.**
   [Enable Search Console API](https://console.cloud.google.com/apis/api/searchconsole.googleapis.com/overview)
   → Enable.
3. **Create a service account with a JSON key.**
   IAM & Admin → Service Accounts → Create: name `masjidly-search-console`,
   no roles needed (skip the grant step). Then open it → Keys → Add key →
   Create new key → JSON. Save the downloaded file as:

   ```
   secrets/gsc-service-account.json      (repo root — gitignored, never commit, never paste into chat/logs)
   ```

   The script auto-detects that path. Or point `GSC_SERVICE_ACCOUNT_JSON` at it in `.env.local`.
4. **Grant the service account read access to the property.** In Search Console open
   [Users and permissions](https://search.google.com/search-console/users?resource_id=sc-domain%3Amasjidly.com)
   → Add users → paste the service account's `client_email` (ends in
   `@…iam.gserviceaccount.com`, from the key file) → **Restricted** → Add.
   Takes effect within minutes.
5. **Verify from the repo root:**

   ```bash
   python3 scripts/search-console.py sites
   python3 scripts/search-console.py performance --start 2026-12-10 --end 2026-12-15 --dimensions none
   ```

   `sites` must list `sc-domain:masjidly.com`. The performance window must reproduce the
   17 Dec audit baseline: **clicks=18, impressions=3910, ctr=0.46%, avg_position=30.9**
   (tiny restatement drift is normal).

To revoke: delete the key under the service account's Keys tab and remove the user in
Search Console. Rotate by creating a new key and deleting the old one.

## One-time setup — Option B: OAuth refresh token (fallback)

Use this if you don't want a service account. No Search Console user changes needed —
the consenting account is already `siteOwner`.

1. Same Google Cloud project → APIs & Services → OAuth consent screen: External,
   app name `masjidly-search-console-reader`, support/developer email = the account,
   add yourself as a test user. **Publish the app to production** afterwards:
   testing-mode refresh tokens expire after 7 days.
2. Credentials → Create credentials → OAuth client ID → **Desktop app**.
   Put the client ID/secret in `.env.local` as `GSC_OAUTH_CLIENT_ID` /
   `GSC_OAUTH_CLIENT_SECRET` (see `.env.example`).
3. Mint the refresh token (sign-in must be the Mikhail Speaks account):

   ```bash
   python3 scripts/search-console.py auth-url        # open the printed URL, approve
   python3 scripts/search-console.py exchange-code <code-from-redirect>
   ```

   The redirect goes to `http://localhost:8500/` — the page won't load, but the
   `code` parameter is in the address bar. Save the printed
   `GSC_OAUTH_REFRESH_TOKEN=…` line into `.env.local`. Codes are single-use and
   expire quickly; re-run `auth-url` if one is stale.
4. Verify with the same `sites` / `performance` commands as Option A.

## Usage

Credentials resolve in this order: `GSC_ACCESS_TOKEN` → service-account key →
OAuth refresh token. Values are read from the repo-root `.env.local` automatically
(`--no-env` to skip, `--env-file <path>` for another file).

```bash
# properties this credential can see
python3 scripts/search-console.py sites

# daily totals, last ~28 days with data (GSC final data lags ~3 days)
python3 scripts/search-console.py performance

# property totals for a fixed window (matches the audit baseline above)
python3 scripts/search-console.py performance --start 2026-12-10 --end 2026-12-15 --dimensions none

# top queries / pages, paged through all rows, saved to a file
python3 scripts/search-console.py performance --dimensions query --all-rows --out /tmp/gsc-queries.json
python3 scripts/search-console.py performance --dimensions page --filter page:contains:/mosques/

# countries / devices
python3 scripts/search-console.py performance --dimensions country,device --start 2026-12-01 --end 2026-12-19

# sitemaps submitted for the property
python3 scripts/search-console.py sitemaps

# index status of one URL (URL Inspection API quota: 2,000/day/project)
python3 scripts/search-console.py inspect-url https://masjidly.com/mosques/birmingham-central-mosque
```

Other properties visible to the account (from `sites`): `sc-domain:masjidly.com`,
`sc-domain:sheffieldmasjids.com`, `sc-domain:mikhailspeaks.org`,
`sc-domain:mikhailwijanarko.com`, `sc-domain:mikhailwijanarko.xyz`,
`sc-domain:meitechnologies.co.uk`, `sc-domain:indonesiancafe.co.uk`,
`sc-domain:almurajaah.org`. Pass `--site sc-domain:<domain>` for any of them.

## Troubleshooting

| Symptom | Fix |
|---|---|
| `HTTP 403 … has not been used in project … or it is disabled` | Enable the API on the credential's project (setup step 2). |
| `HTTP 403 … does not have sufficient permission` | Service account not added to the property yet (step 4), site URL wrong, or (OAuth) consent given with a different Google account than the property owner. |
| `HTTP 404` | Run `sites` and copy the exact `siteUrl`; domain properties need the `sc-domain:` prefix. |
| Empty `rows` for recent dates | GSC data lags ~2–3 days for final numbers; end recent queries at today−3. |
| `HTTP 429` | Quota hit (per project). Wait, or use a second project/key if this becomes a scheduled job. |
| `No Google credentials found` | Add one credential set to `.env.local` (`.env.example` lists the names). |

## Notes

- Treg's `google-search-console.sites` / `google-search-console.performance`
  connectors (free, team-connected) read the same property and returned the same
  10–15 Dec totals (18 / 3,910 / 0.46% / 30.9) on 22 Dec 2026. This script is the
  repo-owned equivalent; numbers from both routes should match.
- Read-only by design: sitemap submission and property management are not exposed.
  Granting a mutable scope later means reissuing the credential with
  `https://www.googleapis.com/auth/webmasters`.
- Baseline audit context: `aeo-audit/2026-12-14-baseline/audit.md` §“Google Search Console follow-up”.
