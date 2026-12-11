# Branded mosque app catalog

Installed under `/Applications/<Name>.app` (iOS-on-Mac wrappers).

## Family A - Masjidi / Apptimist white-labels

Source of truth: app AsyncStorage key `prayer_times_<subdomain>` under
`~/Library/Containers/<bundle>/Data/Library/Application Support/<bundle>/RCTAsyncLocalStorage_V1/`
(long values in `md5(key)` side files). Widget near-term window:
`~/Library/Group Containers/group.<bundle>/Library/Preferences/group.<bundle>.plist` → `widgetData`.

| App name | Bundle ID | Subdomain | Repo slug | City |
| --- | --- | --- | --- | --- |
| Firth Park Sheffield | `net.Apptimist.FirthPark` | `fpcc` | `firth-park-cultural-centre` | sheffield |
| Ummah Center Sheffield | `com.ummah.center` | `ummahcenter` | `sheffield-ummah-center` | sheffield |
| Masjid Risalah | `net.Apptimist.MosqueApp` | `awqat` | `masjid-risalah` | sheffield |
| Sheffield Grand Mosque | `net.Apptimist.EmaanTrust` | `emaantrust` | `sheffield-grand-mosque` | sheffield |
| Masjid Ar Rahman | `net.apptimist.alrahman` | `alrahman` | `al-rahman-mosque` | sheffield |
| Masjid Quba | `net.apptimist.MasjidQubaSheffield` | `masjidquba` | `masjid-quba-education-centre` | sheffield |

Repo helpers:

- `scripts/sync-sheffield-from-branded-apps.py` (all except Quba)
- `scripts/sync-quba-from-official-app.py`
- `scripts/sync-sheffield-jummah-from-apps.py`

### Known upstream defects (keep repo)

- **awqat (Risalah):** late October after BST→GMT often stuck +1h on adhan; maghrib iqamah then looks +65 vs correct GMT adhan.
- **emaantrust (Grand Mosque):** March GMT→BST step often missing on adhan.
- **fpcc (Firth Park):** December 2026 days 1-17 publish the Isha adhan in the
 morning (`06:08` instead of `17:08`). `sync-sheffield-from-branded-apps.py`
 rejects any Isha adhan earlier than that day's Dhuhr.
- **masjidquba:** August maghrib iqamah sometimes holds Isha (~63-100 min later); some sunrise gaps &lt; 50 min after fajr; rare isha iqamah before isha.
 AsyncStorage can hold 62 December rows (this year + next), so
 `sync-quba-from-official-app.py` filters to the current year before the
 day-count check.
- Blank Jan 1 cells on some tenants - keep repo.
- Flat year-long `jumah_prayer` can land before summer Dhuhr; jummah sync script surfaces that.

Guards: maghrib iqamah gap &gt; 15 min; fajr-sunrise &lt; 50 min; iqamah before its adhan; DST month skip when boundary step disagrees.

## Family B - Salaah Times apps (HTTP feeds)

Open the apps to refresh if asked; **verify/write via HTTP**, not App Group scraping.

| App name | Bundle ID | Feed | Repo area |
| --- | --- | --- | --- |
| Batley Salaah Times | `com.lightrains.salaahtimes` | `https://batleysalaahtimes.com/api` | `gb/batley/*` (+ Dewsbury Madressah Al Hira) |
| Dewsbury Salaah Times | `com.dewsburysalah.app` | `https://dewsburysalaahtimes.com/management/api/v1/prayers` | `gb/dewsbury/*` |
| Scunthorpe Central Mosque | `com.orderpal.scm` | PrayDisplay `https://time.scunthorpemosque.co.uk/api/display/SCM` (app's own today endpoint is auth-gated) | `gb/scunthorpe/scunthorpe-central-mosque` |

Repo helpers:

- `scripts/verify-salaah-times-apps.py --months M,M`
- `scripts/extract-salaah-times-apps.py`

### Traps

- Batley rolling window: only current + next month; older months empty.
- Dewsbury Dhuhr `23:55` → normalize to `11:55`.
- Dewsbury Madrasah Islamiyah omits Friday Dhuhr - carry previous day; jummah from it.
- Cross-listed Quba (Thornhill): Dewsbury feed wins over Batley.
- Curated cells (`"-"` Friday Dhuhr, dual Jumu'ah) survive extractor blanks.
- Scunthorpe `jummahTime` is Friday Dhuhr **adhan**; use `dhuhrIqamah` for `jummah_iqamah`.
