#!/usr/bin/env python3
"""Extract Makkah Masjid (Leeds) 2026 prayer times from the official About page.

Source: https://makkahmosque.co.uk/about/?month=MM-2026#prayerTable
Beginning + Jamaat HTML tables. Maghrib begin is blank on the source → use Maghrib
jamaat (site text: when Maghrib begin is unspecified it equals Jamaat).
Sunrise/shurooq is not published → "Not available" (same convention as Edinburgh Central).
Jummah: Zhur jamaat is 1:00 pm year-round on the table; mosque announced Jummah at 1pm.
"""
from __future__ import annotations

import json
import re
import urllib.request
from pathlib import Path

from bs4 import BeautifulSoup

BASE = "https://makkahmosque.co.uk/about/?month={mm}-2026"
OUT = Path("public/data/mosques/gb/leeds/makkah-masjid-leeds")
UA = {"User-Agent": "Mozilla/5.0 (compatible; sheffield-masjids/1.0)"}

MONTHS = [
    ("january", "01"),
    ("february", "02"),
    ("march", "03"),
    ("april", "04"),
    ("may", "05"),
    ("june", "06"),
    ("july", "07"),
    ("august", "08"),
    ("september", "09"),
    ("october", "10"),
    ("november", "11"),
    ("december", "12"),
]

def to24(raw: str) -> str:
    raw = raw.strip().lower().replace(".", ":")
    if not raw:
        raise ValueError("empty time")
    m = re.fullmatch(r"(\d{1,2}):(\d{2})\s*(am|pm)", raw)
    if not m:
        raise ValueError(f"bad time: {raw!r}")
    h, mi = int(m.group(1)), int(m.group(2))
    ap = m.group(3)
    if ap == "pm" and h != 12:
        h += 12
    elif ap == "am" and h == 12:
        h = 0
    return f"{h:02d}:{mi:02d}"


def to24_dhuhr_jamaat(raw: str) -> str:
    """Zhur jamaat; fix occasional source typos like '2:00 am' (meant pm)."""
    t = to24(raw)
    h = int(t.split(":")[0])
    # Dhuhr jamaat at Makkah is 1:00pm or 2:00pm. A 1–2 am reading is a bad am label.
    if h in (1, 2):
        return f"{h + 12:02d}:{t.split(':')[1]}"
    return t


def fetch(mm: str) -> str:
    req = urllib.request.Request(BASE.format(mm=mm), headers=UA)
    with urllib.request.urlopen(req, timeout=45) as resp:
        return resp.read().decode("utf-8", "ignore")


def parse_day_label(label: str) -> int:
    m = re.match(r"(\d{1,2})(?:st|nd|rd|th)?\b", label.strip(), re.I)
    if not m:
        raise ValueError(f"bad day label: {label!r}")
    return int(m.group(1))


def parse_table_rows(table) -> dict[int, list[str]]:
    """Parse day rows. Keep the first occurrence of each day.

    Some month pages append the next month's 1st as an extra trailing row
    (e.g. February ends with another "1st Sun"), which must not overwrite day 1.
    """
    rows: dict[int, list[str]] = {}
    for tr in table.find_all("tr"):
        cells = [c.get_text(" ", strip=True) for c in tr.find_all("td")]
        if len(cells) < 6:
            continue
        if not re.match(r"\d", cells[0]):
            continue
        day = parse_day_label(cells[0])
        if day in rows:
            continue
        rows[day] = cells[1:6]  # fajr zhur asr maghrib isha
    return rows


def parse_month(month: str, html: str) -> dict:
    soup = BeautifulSoup(html, "html.parser")
    block = soup.select_one("div.monthly-timetable-details.d-none.d-lg-block")
    if block is None:
        raise SystemExit(f"{month}: desktop timetable block missing")
    tables = block.select("table.table-prayer-time")
    if len(tables) < 2:
        raise SystemExit(f"{month}: expected begin+jamaat tables, got {len(tables)}")

    begin_rows = parse_table_rows(tables[0])
    jamaat_rows = parse_table_rows(tables[1])
    if set(begin_rows) != set(jamaat_rows):
        raise SystemExit(
            f"{month}: begin/jamaat day mismatch "
            f"{sorted(set(begin_rows) ^ set(jamaat_rows))}"
        )

    prayer_times = []
    iqamah_times = []
    for day in sorted(begin_rows):
        b = begin_rows[day]
        j = jamaat_rows[day]
        fajr_b, dhuhr_b, asr_b, maghrib_b, isha_b = b
        fajr_j, dhuhr_j, asr_j, maghrib_j, isha_j = j

        maghrib_jamaat = to24(maghrib_j)
        maghrib_begin = to24(maghrib_b) if maghrib_b.strip() else maghrib_jamaat

        prayer_times.append(
            {
                "date": day,
                "fajr": to24(fajr_b),
                "shurooq": "Not available",
                "dhuhr": to24(dhuhr_b),
                "asr": to24(asr_b),
                "maghrib": maghrib_begin,
                "isha": to24(isha_b),
            }
        )
        iqamah_times.append(
            {
                "date_range": str(day),
                "fajr": to24(fajr_j),
                "dhuhr": to24_dhuhr_jamaat(dhuhr_j),
                "asr": to24(asr_j),
                "maghrib": maghrib_jamaat,
                "isha": to24(isha_j),
            }
        )

    # Jummah follows Zhur jamaat (1pm winter / 2pm summer). On DST months the table
    # switches mid-month — use the last day's Zhur jamaat (post-change state).
    jummah = iqamah_times[-1]["dhuhr"]

    return {
        "month": month.upper(),
        "prayer_times": prayer_times,
        "iqamah_times": iqamah_times,
        "jummah_iqamah": jummah,
    }


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    for month, mm in MONTHS:
        html = fetch(mm)
        payload = parse_month(month, html)
        path = OUT / f"{month}.json"
        path.write_text(json.dumps(payload, indent=2) + "\n")
        d1 = payload["prayer_times"][0]
        i1 = payload["iqamah_times"][0]
        print(
            f"OK {month} days={len(payload['prayer_times'])} "
            f"day1 begin fajr={d1['fajr']} maghrib={d1['maghrib']} "
            f"jamaat fajr={i1['fajr']} maghrib={i1['maghrib']} -> {path}"
        )


if __name__ == "__main__":
    main()
