#!/usr/bin/env python3
"""Extract Masjid Noorul Islam Bradford (2026) monthly timetable JSON.

Source: https://www.masjidnoorulislam.co.uk/prayer-timetable/?mmsuite_month={1-12}
(custom WordPress plugin "masjid-madrassah-suite"; server-rendered HTML table
with Begins/Jama'ah columns per prayer, 12-hour times without AM/PM).

The site only publishes real data for Jan-Mar and Jul-Dec 2026: April, May and
June return a table of 12:00 placeholders. Those months are skipped (partial
year) rather than written.

Jumu'ah: the weekly Zuhr Jama'ah column (13:15 winter / 13:45 summer) does not
apply on Fridays. The homepage today's table lists three Jumu'ah sittings
(12:20pm, 1:00pm & 1:40pm), which has no seasonal variant on the site; those
are stored as jummah_iqamah "12:20 / 13:00 / 13:40" and Friday iqamah rows get
dhuhr 12:20 plus the same string in a `jummah` field (the multi-sitting format
used by Dewsbury Zakaria Masjid).

DST repair: the plugin switches adhan times to BST on 28 Mar 2026, one day
before the real UK transition (Sun 29 Mar 2026). The 28 Mar adhan row is
shifted back 60 minutes (matching Al-Huda Masjid Bradford's 2026 solar times
to within a minute); jama'ah values are kept as printed, including the odd
Zuhr Jama'ah 13:34 that day. See the mosque SOURCE.md.

Run from repo root: python3 scripts/extract-noorul-islam-bradford.py [--year 2026]
"""

from __future__ import annotations

import argparse
import calendar
import datetime
import json
import re
import urllib.request
from html.parser import HTMLParser
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SLUG = "masjid-noorul-islam-bradford"
MONTHS = [
    "january", "february", "march", "april", "may", "june",
    "july", "august", "september", "october", "november", "december",
]
JUMMAH = "12:20 / 13:00 / 13:40"
BASE = "https://www.masjidnoorulislam.co.uk/prayer-timetable/"


def fetch(url: str) -> str:
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
    with urllib.request.urlopen(req, timeout=30) as r:
        return r.read().decode("utf-8", "replace")


class TableParser(HTMLParser):
    def __init__(self) -> None:
        super().__init__()
        self.in_table = False
        self.rows: list[list[str]] = []
        self.cur_row: list[str] | None = None
        self.cur_cell: str | None = None

    def handle_starttag(self, tag, attrs):
        cls = dict(attrs).get("class", "")
        if tag == "table" and "mmsuite-timetable" in cls:
            self.in_table = True
        elif self.in_table and tag == "tr":
            self.cur_row = []
        elif self.in_table and tag in ("td", "th") and self.cur_row is not None:
            self.cur_cell = ""

    def handle_data(self, data):
        if self.cur_cell is not None:
            self.cur_cell += data

    def handle_endtag(self, tag):
        if self.in_table and tag in ("td", "th") and self.cur_cell is not None:
            self.cur_row.append(self.cur_cell.strip())
            self.cur_cell = None
        elif self.in_table and tag == "tr" and self.cur_row is not None:
            self.rows.append(self.cur_row)
            self.cur_row = None
        elif tag == "table" and self.in_table:
            self.in_table = False


def conv_am(hm: str) -> str:
    h, mi = hm.split(":")
    return f"{int(h):02d}:{mi}"


def conv_pm(hm: str) -> str:
    h, mi = hm.split(":")
    h = int(h)
    return f"{12 if h == 12 else h + 12:02d}:{mi}"


def conv_noon(hm: str) -> str:
    """Dhuhr begins: 11:xx (winter GMT) or 12:xx noon stay; 1:xx is PM (BST)."""
    h, mi = hm.split(":")
    h = int(h)
    if h in (11, 12):
        return f"{h:02d}:{mi}"
    return f"{h + 12:02d}:{mi}"


def shift(hhmm: str, minutes: int) -> str:
    h, mi = map(int, hhmm.split(":"))
    total = (h * 60 + mi + minutes) % (24 * 60)
    return f"{total // 60:02d}:{total % 60:02d}"


def mins(hhmm: str) -> int:
    h, mi = map(int, hhmm.split(":"))
    return h * 60 + mi


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--year", type=int, default=2026)
    args = ap.parse_args()
    year = args.year

    out_dir = ROOT / "public/data/mosques/gb/bradford" / SLUG
    out_dir.mkdir(parents=True, exist_ok=True)
    written = []
    skipped = []

    for mnum, month in enumerate(MONTHS, start=1):
        page = fetch(f"{BASE}?mmsuite_month={mnum}")
        parser = TableParser()
        parser.feed(page)
        rows = [r for r in parser.rows if r and re.match(r"^\d+ ", r[0])]
        days = calendar.monthrange(year, mnum)[1]
        assert len(rows) == days, (month, len(rows), days)
        exp_wd = datetime.date(year, mnum, 1).strftime("%a")
        assert rows[0][0] == f"1 {exp_wd}", (month, rows[0][0], exp_wd)

        cells = [c for r in rows for c in r[1:]]
        if cells.count("12:00") > len(cells) // 2:
            skipped.append((month, "site returns 12:00 placeholders"))
            print(f"SKIP {month}: placeholder table ({cells.count('12:00')}x 12:00)")
            continue

        prayer_times, iqamah_times = [], []
        for r in rows:
            assert len(r) == 12, (month, r)
            day = int(r[0].split()[0])
            # r = [date, FajrBeg, FajrJam, Sunrise, ZuhrBeg, ZuhrJam, AsrBeg,
            #      AsrJam, MaghribBeg, MaghribJam, IshaBeg, IshaJam]
            fajr, shurooq = conv_am(r[1]), conv_am(r[3])
            dhuhr, asr = conv_noon(r[4]), conv_pm(r[6])
            maghrib, isha = conv_pm(r[8]), conv_pm(r[10])
            jf = conv_am(r[2])
            jz = conv_pm(r[5])
            ja = conv_pm(r[7])
            jm = conv_pm(r[9])
            ji = conv_pm(r[11])

            if year == 2026 and mnum == 3 and day == 28:
                # Plugin applies BST one day early (real transition 29 Mar).
                # Solar (adhan) row back 60 min; Maghrib jama'ah is the same
                # instant as adhan so it moves too. Other jama'ah as printed.
                fajr, shurooq = shift(fajr, -60), shift(shurooq, -60)
                dhuhr, asr = shift(dhuhr, -60), shift(asr, -60)
                maghrib, isha = shift(maghrib, -60), shift(isha, -60)
                jm = shift(jm, -60)

            order = [fajr, shurooq, dhuhr, asr, maghrib, isha]
            assert all(mins(order[i]) < mins(order[i + 1]) for i in range(5)), (month, day, order)
            assert "10:00" <= dhuhr <= "15:00", (month, day, dhuhr)

            prayer_times.append(
                {"date": day, "fajr": fajr, "shurooq": shurooq, "dhuhr": dhuhr,
                 "asr": asr, "maghrib": maghrib, "isha": isha}
            )
            iq = {"date_range": str(day), "fajr": jf, "dhuhr": jz, "asr": ja,
                  "maghrib": jm, "isha": ji}
            if datetime.date(year, mnum, day).weekday() == 4:  # Friday
                iq["dhuhr"] = "12:20"
                iq["jummah"] = JUMMAH
            iqamah_times.append(iq)

        out = {
            "month": month.upper(),
            "prayer_times": prayer_times,
            "iqamah_times": iqamah_times,
            "jummah_iqamah": JUMMAH,
        }
        path = out_dir / f"{month}.json"
        path.write_text(json.dumps(out, indent=2) + "\n")
        written.append(month)
        print(f"Wrote {path.relative_to(ROOT)} ({len(prayer_times)} days)")

    print(f"\nWritten: {written}")
    print(f"Skipped: {skipped}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
