#!/usr/bin/env python3
"""Extract Al Kalaam (Ilford) 2026 prayer times from the published Google Sheet CSV.

Source used by https://alkalaam.co.uk/salah:
  docs.google.com/.../2PACX-1vRqHBQr.../pub?gid=1403432634&single=true&output=csv
"""

from __future__ import annotations

import csv
import io
import json
import urllib.request
from pathlib import Path

SHEET_CSV = (
    "https://docs.google.com/spreadsheets/d/e/"
    "2PACX-1vRqHBQrCMmBGilRFhx_UN3QiZ_gdR4C-XHYkCG5bXHoJe45Aq-7QKK-WQxlVRmfEP5I900A1epPTf0m/"
    "pub?gid=1403432634&single=true&output=csv"
)
OUT_DIR = Path("public/data/mosques/gb/ilford/al-kalaam")
MONTH_NAMES = [
    "JANUARY",
    "FEBRUARY",
    "MARCH",
    "APRIL",
    "MAY",
    "JUNE",
    "JULY",
    "AUGUST",
    "SEPTEMBER",
    "OCTOBER",
    "NOVEMBER",
    "DECEMBER",
]
MONTH_FILES = [name.lower() for name in MONTH_NAMES]
MONTH_HEADER = {name.title() for name in MONTH_FILES}
EXPECTED_DAYS = {
    "JANUARY": 31,
    "FEBRUARY": 28,
    "MARCH": 31,
    "APRIL": 30,
    "MAY": 31,
    "JUNE": 30,
    "JULY": 31,
    "AUGUST": 31,
    "SEPTEMBER": 30,
    "OCTOBER": 31,
    "NOVEMBER": 30,
    "DECEMBER": 31,
}


def fetch_csv() -> str:
    req = urllib.request.Request(
        SHEET_CSV,
        headers={"User-Agent": "Mozilla/5.0 (compatible; Sheffield-Masjids/1.0)"},
    )
    with urllib.request.urlopen(req, timeout=45) as resp:
        return resp.read().decode("utf-8", "replace")


def normalize_hhmm(value: str) -> str:
    value = value.strip()
    hour_s, minute = value.split(":", 1)
    return f"{int(hour_s):02d}:{minute}"


def parse_jummah(rows: list[list[str]]) -> str:
    """Header: Jumm'ah 1 Iqamah 12:45, Jumm'ah 2 Iqamah 13:20."""
    for row in rows[:10]:
        joined = " ".join(row)
        if "Jumm" in joined and "Iqamah" in joined:
            times = [c.strip() for c in row if c and ":" in c]
            # Begins/Iqamah pairs: keep iqamah values (2nd and 4th clock-like cells
            # when present). Published row is:
            # Jumm'ah 1, , Begins, 12:30, Iqamah, 12:45, Jumm'ah 2, , Begins, , Iqamah, 13:20
            iqamahs = []
            for i, cell in enumerate(row):
                if cell.strip().lower() == "iqamah" and i + 1 < len(row) and ":" in row[i + 1]:
                    iqamahs.append(row[i + 1].strip())
            if len(iqamahs) >= 2:
                return f"{normalize_hhmm(iqamahs[0])} / {normalize_hhmm(iqamahs[1])}"
            if len(iqamahs) == 1:
                return normalize_hhmm(iqamahs[0])
            if len(times) >= 2:
                return f"{normalize_hhmm(times[1])} / {normalize_hhmm(times[-1])}"
    raise RuntimeError("could not parse jummah iqamah from sheet header")


def parse_months(rows: list[list[str]]) -> dict[str, list[dict]]:
    months: dict[str, list[dict]] = {}
    current: str | None = None
    for row in rows:
        if not row:
            continue
        head = (row[0] or "").strip()
        if head in MONTH_HEADER:
            current = head.upper()
            months[current] = []
            continue
        if current is None:
            continue
        if head.lower().startswith("date"):
            continue
        if not head.isdigit():
            continue
        day = int(head)
        # Date, Days, FajrB, FajrI, Sunrise, DhuhrB, DhuhrI, AsrB, AsrI, MaghribB, MaghribI, IshaB, IshaI
        if len(row) < 13:
            raise RuntimeError(f"{current} day {day}: expected 13 columns, got {len(row)}: {row}")
        cells = [c.strip() for c in row[:13]]
        for idx, label in enumerate(
            [
                "fajr_adhan",
                "fajr_iqamah",
                "shurooq",
                "dhuhr_adhan",
                "dhuhr_iqamah",
                "asr_adhan",
                "asr_iqamah",
                "maghrib_adhan",
                "maghrib_iqamah",
                "isha_adhan",
                "isha_iqamah",
            ],
            start=2,
        ):
            if not cells[idx] or ":" not in cells[idx]:
                raise RuntimeError(f"{current} day {day}: bad {label}={cells[idx]!r}")
        months[current].append(
            {
                "date": day,
                "fajr": normalize_hhmm(cells[2]),
                "shurooq": normalize_hhmm(cells[4]),
                "dhuhr": normalize_hhmm(cells[5]),
                "asr": normalize_hhmm(cells[7]),
                "maghrib": normalize_hhmm(cells[9]),
                "isha": normalize_hhmm(cells[11]),
                "iqamah": {
                    "fajr": normalize_hhmm(cells[3]),
                    "dhuhr": normalize_hhmm(cells[6]),
                    "asr": normalize_hhmm(cells[8]),
                    "maghrib": normalize_hhmm(cells[10]),
                    "isha": normalize_hhmm(cells[12]),
                },
            }
        )
    return months


def assert_plausible(month_name: str, days: list[dict]) -> None:
    expect = EXPECTED_DAYS[month_name]
    if len(days) != expect:
        raise RuntimeError(f"{month_name}: expected {expect} days, got {len(days)}")
    dates = [d["date"] for d in days]
    if dates != list(range(1, expect + 1)):
        raise RuntimeError(f"{month_name}: dates not contiguous 1..{expect}: {dates[:5]}...")
    for d in days:
        hour = int(d["dhuhr"].split(":")[0])
        if not 10 <= hour <= 15:
            raise RuntimeError(f"{month_name} day {d['date']}: dhuhr adhan {d['dhuhr']} out of range")
        iq_hour = int(d["iqamah"]["dhuhr"].split(":")[0])
        if not 10 <= iq_hour <= 15:
            raise RuntimeError(
                f"{month_name} day {d['date']}: dhuhr iqamah {d['iqamah']['dhuhr']} out of range"
            )


def write_month(month_name: str, days: list[dict], jummah: str) -> Path:
    out = {
        "month": month_name,
        "prayer_times": [
            {
                "date": d["date"],
                "fajr": d["fajr"],
                "shurooq": d["shurooq"],
                "dhuhr": d["dhuhr"],
                "asr": d["asr"],
                "maghrib": d["maghrib"],
                "isha": d["isha"],
            }
            for d in days
        ],
        "iqamah_times": [
            {
                "date_range": str(d["date"]),
                "fajr": d["iqamah"]["fajr"],
                "dhuhr": d["iqamah"]["dhuhr"],
                "asr": d["iqamah"]["asr"],
                "maghrib": d["iqamah"]["maghrib"],
                "isha": d["iqamah"]["isha"],
            }
            for d in days
        ],
        "jummah_iqamah": jummah,
    }
    path = OUT_DIR / f"{month_name.lower()}.json"
    path.write_text(json.dumps(out, indent=2) + "\n")
    return path


def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    rows = list(csv.reader(io.StringIO(fetch_csv())))
    jummah = parse_jummah(rows)
    months = parse_months(rows)
    if set(months) != set(MONTH_NAMES):
        raise RuntimeError(f"unexpected months: {sorted(months)}")
    for name in MONTH_NAMES:
        assert_plausible(name, months[name])
        path = write_month(name, months[name], jummah)
        print(f"Wrote {path} ({len(months[name])} days, jummah {jummah})")


if __name__ == "__main__":
    main()
