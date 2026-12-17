#!/usr/bin/env python3
"""Extract Leeds Islamic Centre prayer times from leedsic.com monthly HTML tables.

Source: https://leedsic.com/prayer-times/{month}
Oct–Dec pages publish 2026; Jan–Sep publish 2027 (site rolls forward).
Maghrib jamaat = Maghrib begin (sunset). Dual Jumu'ah sittings from site seasonal rules.
"""
from __future__ import annotations

import json
import re
import urllib.request
from pathlib import Path

from bs4 import BeautifulSoup

BASE = "https://leedsic.com/prayer-times"
OUT = Path("public/data/mosques/gb/leeds/leeds-islamic-centre")
UA = {"User-Agent": "Mozilla/5.0 (compatible; sheffield-masjids/1.0)"}

MONTHS = [
    "january",
    "february",
    "march",
    "april",
    "may",
    "june",
    "july",
    "august",
    "september",
    "october",
    "november",
    "december",
]

# Site: Winter (GMT, clocks back in Oct) Main 1:00 / Old 1:45;
# Summer (BST, clocks forward in March) Main 1:30 / Old 3:00.
WINTER_JUMMAH = "13:00 / 13:45"
SUMMER_JUMMAH = "13:30 / 15:00"


def to24(raw: str) -> str:
    raw = raw.strip().lower().replace(".", ":")
    m = re.fullmatch(r"(\d{1,2}):(\d{2})\s*(am|pm)?", raw)
    if not m:
        raise ValueError(f"bad time: {raw!r}")
    h, mi = int(m.group(1)), int(m.group(2))
    ap = m.group(3)
    if ap == "pm" and h != 12:
        h += 12
    elif ap == "am" and h == 12:
        h = 0
    elif ap is None:
        # Table uses am for Fajr/sunrise only; afternoon times are bare 12h.
        # Columns after sunrise are always PM-context except 12:xx noon.
        pass
    return f"{h:02d}:{mi:02d}"


def to24_begin_col(raw: str, col: str) -> str:
    """Convert beginning-column times with am/pm inference by column.

    Site note: am for Fajr/sunrise, pm for the rest — but bare 11:xx Zuhr is morning.
    """
    raw = raw.strip()
    if re.search(r"[ap]m", raw, re.I):
        return to24(raw)
    h, mi = map(int, raw.split(":"))
    if col in ("fajr", "shurooq"):
        if h == 12:
            h = 0
    elif col == "dhuhr":
        # 11:xx / 12:xx stay; 1:xx–9:xx are afternoon.
        if 1 <= h <= 9:
            h += 12
    else:
        # asr / maghrib / isha
        if h < 12:
            h += 12
    return f"{h:02d}:{mi:02d}"


def to24_jamaat_col(raw: str, col: str) -> str:
    raw = raw.strip()
    if re.search(r"[ap]m", raw, re.I):
        return to24(raw)
    h, mi = map(int, raw.split(":"))
    if col == "fajr":
        if h == 12:
            h = 0
    else:
        if h < 12:
            h += 12
    return f"{h:02d}:{mi:02d}"


def fetch(month: str) -> str:
    req = urllib.request.Request(f"{BASE}/{month}", headers=UA)
    with urllib.request.urlopen(req, timeout=45) as resp:
        return resp.read().decode("utf-8", "ignore")


def parse_month(month: str, html: str) -> tuple[int, dict]:
    years = sorted(set(re.findall(rf"{month.capitalize()} (20\d{{2}})", html, re.I)))
    if len(years) != 1:
        raise SystemExit(f"{month}: expected one year, got {years}")
    year = int(years[0])

    soup = BeautifulSoup(html, "html.parser")
    tables = soup.find_all("table")
    if not tables:
        raise SystemExit(f"{month}: no table")
    table = tables[0]
    prayer_times: list[dict] = []
    iqamah_times: list[dict] = []

    for tr in table.find_all("tr"):
        # Date label is often a <th>; times are <td>.
        # Site pads single-digit hours with an aria-hidden "0" → strip those first.
        raw_cells = tr.find_all(["th", "td"])
        cells: list[str] = []
        for cell in raw_cells:
            clone = BeautifulSoup(str(cell), "html.parser")
            for hidden in clone.select('[aria-hidden="true"]'):
                hidden.decompose()
            cells.append(clone.get_text(" ", strip=True))
        if len(cells) < 12:
            continue
        # ["Tue 1", fajr, sunrise, zuhr, asr, maghrib, isha, jf, jz, ja, jm, ji]
        # Labels may include "Jama'at change" / clock notes after the day number.
        date_label = cells[0]
        dm = re.search(r"(?:Mon|Tue|Wed|Thu|Fri|Sat|Sun)\s+(\d{1,2})\b", date_label, re.I)
        if not dm:
            continue
        day = int(dm.group(1))
        begin_cols = ["fajr", "shurooq", "dhuhr", "asr", "maghrib", "isha"]
        jamaat_cols = ["fajr", "dhuhr", "asr", "maghrib", "isha"]
        begins = {
            name: to24_begin_col(cells[i + 1], name) for i, name in enumerate(begin_cols)
        }
        jamaats = {
            name: to24_jamaat_col(cells[i + 7], name) for i, name in enumerate(jamaat_cols)
        }
        # Maghrib jamaat equals begin (sunset) per site.
        if jamaats["maghrib"] != begins["maghrib"]:
            # Prefer published jamaat column; begin should match. Keep both as published.
            pass
        prayer_times.append({"date": day, **begins})
        iqamah_times.append({"date_range": str(day), **jamaats})

    if not prayer_times:
        raise SystemExit(f"{month}: no day rows")

    # Seasonal jummah for the published year/month.
    if month in ("november", "december", "january", "february"):
        jummah = WINTER_JUMMAH
    elif month == "october":
        # Clocks already back for late Oct; site lists winter jummah for Oct 2026 page.
        jummah = WINTER_JUMMAH
    elif month == "march":
        # Clocks forward late March; site summer rule from change day. Use summer
        # main/old pair as the published summer timetable for March 2027 page.
        jummah = SUMMER_JUMMAH
    else:
        jummah = SUMMER_JUMMAH

    payload = {
        "month": month.upper(),
        "prayer_times": prayer_times,
        "iqamah_times": iqamah_times,
        "jummah_iqamah": jummah,
    }
    return year, payload


def write_month(month: str, year: int, payload: dict) -> Path:
    if year == 2026:
        path = OUT / f"{month}.json"
    else:
        path = OUT / str(year) / f"{month}.json"
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(payload, indent=2) + "\n")
    return path


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    for month in MONTHS:
        html = fetch(month)
        year, payload = parse_month(month, html)
        path = write_month(month, year, payload)
        d1 = payload["prayer_times"][0]
        print(
            f"OK {month} {year} days={len(payload['prayer_times'])} "
            f"day1 fajr={d1['fajr']}/{payload['iqamah_times'][0]['fajr']} "
            f"jummah={payload['jummah_iqamah']} -> {path}"
        )


if __name__ == "__main__":
    main()
