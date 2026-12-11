"""
Turkey city prayer times from Diyanet (Presidency of Religious Affairs).
Each district page at namazvakitleri.diyanet.gov.tr publishes a full yearly
HTML table; this script scrapes the 2026 table for the 10 biggest cities'
central districts. Adhan only: Diyanet publishes no iqamah in these tables.

Source: https://namazvakitleri.diyanet.gov.tr/en-US/<districtId>/prayer-time-for-<slug>
District ids are Diyanet's own location ids for the central district of
each province below.

Run from repo root (writes data files only; registry is updated separately):
  python3 scripts/extract-turkey-diyanet-times.py
"""

import calendar
import json
import re
import unicodedata
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
YEAR = 2026
BASE = "https://namazvakitleri.diyanet.gov.tr/en-US"
UA = (
    "Mozilla/5.0 (X11; Linux x86_64; rv:148.0) Gecko/20100101 Firefox/148.0"
)
MONTHS = [
    "JANUARY", "FEBRUARY", "MARCH", "APRIL", "MAY", "JUNE",
    "JULY", "AUGUST", "SEPTEMBER", "OCTOBER", "NOVEMBER", "DECEMBER",
]

# districtId, slug, cityName, lat, lng (10 biggest cities, central district)
CITIES = [
    (9541, "istanbul", "Istanbul", 41.0082, 28.9784),
    (9206, "ankara", "Ankara", 39.9334, 32.8597),
    (9560, "izmir", "Izmir", 38.4192, 27.1287),
    (9335, "bursa", "Bursa", 40.1885, 29.0601),
    (9225, "antalya", "Antalya", 36.8841, 30.7056),
    (9676, "konya", "Konya", 37.8746, 32.4932),
    (9146, "adana", "Adana", 36.9914, 35.9259),
    (9479, "gaziantep", "Gaziantep", 37.0662, 37.3833),
    (9831, "sanliurfa", "Şanlıurfa", 37.1676, 38.7952),
    (9737, "mersin", "Mersin", 36.8121, 34.6415),
]


def slugify(name):
    folded = unicodedata.normalize("NFKD", name.lower()).encode("ascii", "ignore").decode()
    return re.sub(r"[^a-z0-9-]+", "-", folded).strip("-")


def fetch_year(district_id, city_name):
    url = f"{BASE}/{district_id}/prayer-time-for-{slugify(city_name)}"
    req = urllib.request.Request(
        url,
        headers={
            "User-Agent": UA,
            "Accept": "text/html,application/xhtml+xml",
            "Accept-Language": "en-US,en;q=0.9",
            "Referer": BASE,
        },
    )
    html = urllib.request.urlopen(req, timeout=60).read().decode("utf-8", "ignore")
    rows = []
    for table in re.findall(r"<table[^>]*>(.*?)</table>", html, re.S | re.I):
        trs = re.findall(r"<tr[^>]*>(.*?)</tr>", table, re.S | re.I)
        if len(trs) <= 300:
            continue
        for tr in trs[1:]:
            cells = [
                re.sub(r"<[^>]+>", "", c).strip()
                for c in re.findall(r"<td[^>]*>(.*?)</td>", tr, re.S | re.I)
            ]
            if len(cells) < 8:
                continue
            m = re.match(r"(\d{2})\.(\d{2})\.(\d{4})", cells[0])
            if not m:
                continue
            day, month, year = (int(x) for x in m.groups())
            if year != YEAR:
                continue
            norm = lambda v: ":".join(part.zfill(2) for part in v.split(":"))
            rows.append({
                "month": month,
                "date": day,
                "fajr": norm(cells[2]),
                "shurooq": norm(cells[3]),
                "dhuhr": norm(cells[4]),
                "asr": norm(cells[5]),
                "maghrib": norm(cells[6]),
                "isha": norm(cells[7]),
            })
        break
    return rows


def main():
    for district_id, slug, name, _lat, _lng in CITIES:
        rows = fetch_year(district_id, name)
        out_dir = ROOT / "public" / "data" / "mosques" / "tr" / slug / f"{slug}-mosques"
        out_dir.mkdir(parents=True, exist_ok=True)
        total = 0
        for month_index, month_name in enumerate(MONTHS, 1):
            month_rows = [
                {k: r[k] for k in ("date", "fajr", "shurooq", "dhuhr", "asr", "maghrib", "isha")}
                for r in rows if r["month"] == month_index
            ]
            month_rows.sort(key=lambda x: x["date"])
            want = calendar.monthrange(YEAR, month_index)[1]
            if len(month_rows) != want:
                raise ValueError(f"{name} {month_name}: expected {want}, got {len(month_rows)}")
            payload = {
                "month": month_name,
                "prayer_times": month_rows,
                "iqamah_times": [],
                "jummah_iqamah": "",
            }
            (out_dir / f"{month_name.lower()}.json").write_text(
                json.dumps(payload, indent=2) + "\n"
            )
            total += len(month_rows)
        print(f"{name} ({district_id}): wrote 12 months ({total} days)")


if __name__ == "__main__":
    main()
