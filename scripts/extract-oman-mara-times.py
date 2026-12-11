"""
Oman city prayer times from the Ministry of Endowments and Religious Affairs
(MERA) website. The monthly view at calendar_page2.asp posts CityID/month/year
and returns a daily HTML table (12-hour times without AM/PM markers).
Adhan only: MERA publishes no iqamah for these tables.

Source: https://www.mara.gov.om/calendar_page2.asp (101 cities; CityID is the
dropdown value). Coordinates are the official app-city points
(sources/mara/cities.json in ragibkl/simplesolat-data, from the ministry
app's assets), rounded as published there.

Run from repo root (writes data files only; registry is updated separately):
  python3 scripts/extract-oman-mara-times.py
"""

import calendar
import json
import re
import urllib.parse
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
YEAR = 2026
URL = "https://www.mara.gov.om/calendar_page2.asp"
UA = "Sheffield-Masjids/1.0 (+https://github.com/)"
MONTHS = [
    "JANUARY", "FEBRUARY", "MARCH", "APRIL", "MAY", "JUNE",
    "JULY", "AUGUST", "SEPTEMBER", "OCTOBER", "NOVEMBER", "DECEMBER",
]

# cityID (MERA dropdown), slug, cityName, lat, lng
CITIES = [
    (0, "muscat", "Muscat", 23.583333, 58.266667),
    (1, "ibra", "Ibra", 22.716667, 58.516667),
    (5, "al-buraimi", "Al Buraimi", 24.25, 55.783333),
    (14, "al-duqm", "Al Duqm", 19.633333, 57.666667),
    (15, "rustaq", "Rustaq", 23.433333, 57.416667),
    (29, "bahla", "Bahla", 22.966667, 57.283333),
    (31, "khasab", "Khasab", 26.166667, 56.233333),
    (43, "samail", "Samail", 23.283333, 57.966667),
    (51, "sohar", "Sohar", 24.35, 56.7),
    (55, "salalah", "Salalah", 17.033333, 54.083333),
    (56, "sur", "Sur", 22.55, 59.483333),
    (60, "ibri", "Ibri", 23.216667, 56.466667),
    (78, "nizwa", "Nizwa", 22.916667, 57.516667),
]


def to24(value, column):
    """MERA cells are 12-hour without markers: Asr/Maghrib/Isha are PM,
    Dhuhr is late morning/noon (11/12) or early afternoon (1), Fajr and
    Shurooq are AM."""
    h, m = (int(x) for x in value.strip().split(":"))
    if column in ("asr", "maghrib", "isha") and h < 12:
        h += 12
    elif column == "dhuhr" and h < 11:
        h += 12
    elif column in ("fajr", "shurooq") and h == 12:
        h = 0
    return f"{h:02d}:{m:02d}"


def fetch_month(city_id, month):
    body = urllib.parse.urlencode(
        {"CityID": city_id, "month": month, "year": YEAR, "B1": "OK"}
    ).encode()
    req = urllib.request.Request(
        URL, data=body,
        headers={"User-Agent": UA, "Content-Type": "application/x-www-form-urlencoded"},
    )
    html = urllib.request.urlopen(req, timeout=30).read().decode("utf-8", "ignore")
    rows = []
    for tr in re.findall(r"<tr[^>]*>(.*?)</tr>", html, re.S | re.I):
        cells = [
            re.sub(r"<[^>]+>", "", c).strip()
            for c in re.findall(r"<td[^>]*>(.*?)</td>", tr, re.S | re.I)
        ]
        if len(cells) != 7 or not re.match(r"\d{1,2}/\d{1,2}/\d{4}", cells[0]):
            continue
        day = int(cells[0].split("/")[0])
        rows.append({
            "date": day,
            "fajr": to24(cells[1], "fajr"),
            "shurooq": to24(cells[2], "shurooq"),
            "dhuhr": to24(cells[3], "dhuhr"),
            "asr": to24(cells[4], "asr"),
            "maghrib": to24(cells[5], "maghrib"),
            "isha": to24(cells[6], "isha"),
        })
    return rows


def main():
    for city_id, slug, name, _lat, _lng in CITIES:
        out_dir = ROOT / "public" / "data" / "mosques" / "om" / slug / f"{slug}-mosques"
        out_dir.mkdir(parents=True, exist_ok=True)
        total = 0
        for month_index, month_name in enumerate(MONTHS, 1):
            rows = fetch_month(city_id, month_index)
            want = calendar.monthrange(YEAR, month_index)[1]
            if len(rows) != want or [r["date"] for r in rows] != list(range(1, want + 1)):
                raise ValueError(f"{name} {month_name}: expected {want} days, got {len(rows)}")
            payload = {
                "month": month_name,
                "prayer_times": rows,
                "iqamah_times": [],
                "jummah_iqamah": "",
            }
            (out_dir / f"{month_name.lower()}.json").write_text(
                json.dumps(payload, indent=2) + "\n"
            )
            total += len(rows)
        print(f"{name}: wrote 12 months ({total} days)")


if __name__ == "__main__":
    main()
