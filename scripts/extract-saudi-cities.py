"""
Generate 2026 monthly prayer-time JSON for the additional Saudi city calendars.

Primary source (same as scripts/fetch-saudi-umm-al-qura-times.mjs):
  Official KACST Umm Al-Qura Calendar API
  https://umqserv.kacst.gov.sa/api/v1/Prayer/GetPrayerByYear
  Source page: https://ummulqura.org.sa/en/prayer-times

The KACST service returned HTTP 503 ("Server Unavailable") for curl, node fetch
and a real browser from the generating machine on 2026-12-11, so this script
falls back per city to the KACST mirror published by the MIT-licensed
ragibkl/simplesolat-data repo (CI fetches the KACST API monthly; its SA zones
are the official Umm Al-Qura points in sources/ummulqura/cities.json).
The mirror was cross-checked against the 15 pre-existing SA city files that
were generated directly from the KACST API in Sep 2026: identical times.

Coordinates / zone ids are the official Umm Al-Qura points for each city.
Output shape matches fetch-saudi-umm-al-qura-times.mjs exactly:
adhan only (iqamah_times [], jummah_iqamah "") -- the API publishes no iqamah.

Run from repo root:
  python3 scripts/extract-saudi-cities.py
"""

import calendar
import json
import re
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
YEAR = 2026
USER_AGENT = "Sheffield-Masjids/1.0 (+https://github.com/)"
API_URL = "https://umqserv.kacst.gov.sa/api/v1/Prayer/GetPrayerByYear"
MIRROR_URL = (
    "https://raw.githubusercontent.com/ragibkl/simplesolat-data/main/"
    "data/prayer-times/SA/SA{zone_id}/{year}-{month:02d}.json"
)

MONTHS = [
    "JANUARY", "FEBRUARY", "MARCH", "APRIL", "MAY", "JUNE",
    "JULY", "AUGUST", "SEPTEMBER", "OCTOBER", "NOVEMBER", "DECEMBER",
]

# slug, cityName, lat, lng, simplesolat zone id (official Umm Al-Qura point id)
CITIES = [
    ("arar", "Arar", 30.99, 41.02, 1009),                 # region capital (Northern Borders)
    ("al-bahah", "Al Bahah", 20.01, 41.47, 1012),         # region capital (Al Bahah)
    ("sakaka", "Sakaka", 29.97, 40.2, 1013),              # region capital (Al Jouf)
    ("al-khobar", "Al Khobar", 26.26, 50.21, 80),
    ("dhahran", "Dhahran", 26.239291, 50.040259, 161),
    ("al-qatif", "Al Qatif", 26.56, 50.0, 91),
    ("yanbu", "Yanbu", 24.09, 38.07, 118),
    ("unayzah", "Unayzah", 26.09, 43.97, 89),
    ("ar-rass", "Ar Rass", 25.86, 43.48, 42),
    ("al-kharj", "Al Kharj", 24.15, 47.32, 28),
    ("hafar-al-batin", "Hafar Al Batin", 28.4, 45.97, 68),
    ("bishah", "Bishah", 20.0, 42.6, 56),
    ("al-qunfudhah", "Al Qunfudhah", 19.13, 41.08, 66),
    ("rabigh", "Rabigh", 22.79, 39.03, 93),
    ("khafji", "Khafji", 28.42, 48.49, 76),
    ("al-qurayyat", "Al Qurayyat", 31.33, 37.34, 21),
]

TIME_RE = re.compile(r"^([01]\d|2[0-3]):[0-5]\d$")


def fetch_json(url):
    req = urllib.request.Request(
        url, headers={"Accept": "application/json", "User-Agent": USER_AGENT}
    )
    with urllib.request.urlopen(req, timeout=30) as res:
        return json.loads(res.read().decode("utf-8"))


def fetch_direct_rows(lat, lng):
    """Full year from the KACST API, normalised to our row shape."""
    qs = urllib.parse.urlencode(
        {"yg": YEAR, "lat": lat, "lon": lng, "zone": "3", "lang": "en", "format": "24"}
    )
    rows = fetch_json(f"{API_URL}?{qs}")
    if not isinstance(rows, list):
        raise ValueError("KACST API returned no schedule")
    out = []
    for row in rows:
        t = row["prayerTimes"]
        out.append(
            {
                "date": int(row["gregorianDate"]["day"]),
                "month": int(row["gregorianDate"]["month"]),
                "fajr": t["fajr"],
                "shurooq": t["sunrise"],
                "dhuhr": t["dhuhr"],
                "asr": t["asr"],
                "maghrib": t["maghrib"],
                "isha": t["isha"],
            }
        )
    return out


def fetch_mirror_rows(zone_id):
    """Full year from the simplesolat-data KACST mirror, normalised."""
    out = []
    for month in range(1, 13):
        rows = fetch_json(MIRROR_URL.format(zone_id=zone_id, year=YEAR, month=month))
        for row in rows:
            out.append(
                {
                    "date": int(row["date"].split("-")[2]),
                    "month": month,
                    "fajr": row["fajr"],
                    "shurooq": row["syuruk"],
                    "dhuhr": row["dhuhr"],
                    "asr": row["asr"],
                    "maghrib": row["maghrib"],
                    "isha": row["isha"],
                }
            )
    return out


def validate(rows, city_name):
    expected = 366 if calendar.isleap(YEAR) else 365
    if len(rows) != expected:
        raise ValueError(f"{city_name}: expected {expected} days, got {len(rows)}")
    for month in range(1, 13):
        month_rows = [r for r in rows if r["month"] == month]
        want = calendar.monthrange(YEAR, month)[1]
        if len(month_rows) != want or [r["date"] for r in month_rows] != list(
            range(1, want + 1)
        ):
            raise ValueError(f"{city_name} month {month}: expected days 1..{want}")
        for r in month_rows:
            times = [r[k] for k in ("fajr", "shurooq", "dhuhr", "asr", "maghrib", "isha")]
            if not all(TIME_RE.match(t) for t in times):
                raise ValueError(f"{city_name} {MONTHS[month-1]} day {r['date']}: bad time {times}")
            if times != sorted(times) or len(set(times)) != len(times):
                raise ValueError(f"{city_name} {MONTHS[month-1]} day {r['date']}: unordered {times}")
            if not ("10:00" <= r["dhuhr"] <= "15:00"):
                raise ValueError(f"{city_name} {MONTHS[month-1]} day {r['date']}: implausible dhuhr {r['dhuhr']}")


def main():
    for slug, name, lat, lng, zone_id in CITIES:
        try:
            rows = fetch_direct_rows(lat, lng)
            validate(rows, name)
            source = "kacst-direct"
        except Exception as exc:  # API down (503) etc.: use the KACST mirror
            print(f"{name}: direct KACST failed ({exc}); using mirror SA{zone_id}")
            rows = fetch_mirror_rows(zone_id)
            validate(rows, name)
            source = "simplesolat-mirror"
        out_dir = ROOT / "public" / "data" / "mosques" / "sa" / slug / f"{slug}-mosques"
        out_dir.mkdir(parents=True, exist_ok=True)
        for idx, month_name in enumerate(MONTHS):
            month_rows = [
                {k: r[k] for k in ("date", "fajr", "shurooq", "dhuhr", "asr", "maghrib", "isha")}
                for r in rows
                if r["month"] == idx + 1
            ]
            payload = {
                "month": month_name,
                "prayer_times": month_rows,
                "iqamah_times": [],
                "jummah_iqamah": "",
            }
            (out_dir / f"{month_name.lower()}.json").write_text(
                json.dumps(payload, indent=2) + "\n"
            )
        print(f"{name}: wrote 12 months ({len(rows)} days) via {source}")


if __name__ == "__main__":
    main()
