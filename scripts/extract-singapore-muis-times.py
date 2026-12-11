"""
Singapore prayer times from MUIS via the data.gov.sg CKAN API.
One national timetable. Adhan only: MUIS publishes no iqamah in this dataset.
Times in the dataset are 12-hour without AM/PM markers (Subuh/Syuruk are AM;
Zohor/Asar/Maghrib/Isyak are PM when hour < 12).

Source: https://data.gov.sg/api/action/datastore_search
Dataset: d_a6a206cba471fe04b62dd886ef5eaf22 (MUIS prayer times)

Run from repo root (writes data files only; registry is updated separately):
  python3 scripts/extract-singapore-muis-times.py
"""

import calendar
import json
import urllib.parse
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
YEAR = 2026
API = "https://data.gov.sg/api/action/datastore_search"
RESOURCE_ID = "d_a6a206cba471fe04b62dd886ef5eaf22"
UA = "Sheffield-Masjids/1.0 (+https://github.com/)"
MONTHS = [
    "JANUARY", "FEBRUARY", "MARCH", "APRIL", "MAY", "JUNE",
    "JULY", "AUGUST", "SEPTEMBER", "OCTOBER", "NOVEMBER", "DECEMBER",
]


def to24(value, column):
    h, m = (int(x) for x in value.strip().split(":"))
    if column in ("asr", "maghrib", "isha", "dhuhr") and h < 12:
        # Zohor is 12:xx at noon or 01:xx PM; 11:xx would be late morning.
        if column != "dhuhr" or h < 11:
            h += 12
    elif column in ("fajr", "shurooq") and h == 12:
        h = 0
    return f"{h:02d}:{m:02d}"


def fetch_records():
    records, offset = [], 0
    while True:
        qs = urllib.parse.urlencode(
            {"resource_id": RESOURCE_ID, "limit": 1000, "offset": offset}
        )
        req = urllib.request.Request(f"{API}?{qs}", headers={"User-Agent": UA})
        data = json.loads(urllib.request.urlopen(req, timeout=60).read())
        if not data.get("success"):
            raise ValueError(f"data.gov.sg error: {str(data)[:300]}")
        batch = data["result"]["records"]
        records.extend(batch)
        if len(batch) < 1000:
            return records
        offset += len(batch)


def main():
    rows_by_month = {i: [] for i in range(1, 13)}
    for r in fetch_records():
        year, month, day = (int(x) for x in r["Date"].split("-"))
        if year != YEAR:
            continue
        rows_by_month[month].append({
            "date": day,
            "fajr": to24(r["Subuh"], "fajr"),
            "shurooq": to24(r["Syuruk"], "shurooq"),
            "dhuhr": to24(r["Zohor"], "dhuhr"),
            "asr": to24(r["Asar"], "asr"),
            "maghrib": to24(r["Maghrib"], "maghrib"),
            "isha": to24(r["Isyak"], "isha"),
        })
    out_dir = ROOT / "public" / "data" / "mosques" / "sg" / "singapore" / "singapore-mosques"
    out_dir.mkdir(parents=True, exist_ok=True)
    total = 0
    for month_index, month_name in enumerate(MONTHS, 1):
        rows = sorted(rows_by_month[month_index], key=lambda x: x["date"])
        want = calendar.monthrange(YEAR, month_index)[1]
        if len(rows) != want:
            raise ValueError(f"Singapore {month_name}: expected {want}, got {len(rows)}")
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
    print(f"Singapore: wrote 12 months ({total} days)")


if __name__ == "__main__":
    main()
