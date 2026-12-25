#!/usr/bin/env python3
"""Write Crewe Shahjalal official annual timetable from vision JSON.

Source: user-provided mosque sheet images (no year printed). Filed for 2026
(yearless) and 2027/ per request. Feb 29 on the sheet is omitted for non-leap years.

Iqamah: beginning-only columns → iqamah = adhan until Facebook jamat posts are applied.
"""
from __future__ import annotations

import json
import shutil
from calendar import monthrange
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "public" / "data" / "mosques" / "gb" / "crewe" / "shajalal-mosque-crewe"
VISION = OUT / "vision-2028-extract.json"

MONTH_NUM = {
    "january": 1,
    "february": 2,
    "march": 3,
    "april": 4,
    "may": 5,
    "june": 6,
    "july": 7,
    "august": 8,
    "september": 9,
    "october": 10,
    "november": 11,
    "december": 12,
}
MONTH_UP = {k: k.upper() for k in MONTH_NUM}
JUMMAH = "12:45 / 13:30"


def to_24h(token: str, *, afternoon: bool) -> str:
    token = token.strip().lower().replace(".", ":")
    parts = token.replace("am", "").replace("pm", "").strip().split(":")
    h, m = int(parts[0]), int(parts[1])
    if afternoon:
        if h < 12:
            h += 12
    else:
        if h == 12:
            h = 0
    return f"{h:02d}:{m:02d}"


def convert_row(row: dict, month: int) -> tuple[dict, dict]:
    day = int(row["date"])
    fajr = to_24h(row["fajr"], afternoon=False)
    sunrise = to_24h(row["sunrise"], afternoon=False)
    zuhr_raw = row["zuhr"]
    zh = int(zuhr_raw.split(":")[0])
    if zh == 12:
        dhuhr = f"12:{int(zuhr_raw.split(':')[1]):02d}"
    else:
        dhuhr = to_24h(zuhr_raw, afternoon=True)
    asr = to_24h(row["asr"], afternoon=True)
    maghrib = to_24h(row["magrib"], afternoon=True)
    isha = to_24h(row["isha"], afternoon=True)
    seq = [fajr, sunrise, dhuhr, asr, maghrib, isha]
    for a, b in zip(seq, seq[1:]):
        if a >= b:
            raise SystemExit(f"order fail {month}-{day}: {seq}")
    if not ("10:00" <= dhuhr <= "15:00"):
        raise SystemExit(f"dhuhr out of range {month}-{day} {dhuhr}")
    prayer = {
        "date": day,
        "fajr": fajr,
        "shurooq": sunrise,
        "dhuhr": dhuhr,
        "asr": asr,
        "maghrib": maghrib,
        "isha": isha,
    }
    iqamah = {
        "date_range": str(day),
        "fajr": fajr,
        "dhuhr": dhuhr,
        "asr": asr,
        "maghrib": maghrib,
        "isha": isha,
    }
    return prayer, iqamah


def write_month(year: int, month_key: str, rows: list[dict]) -> Path:
    month_num = MONTH_NUM[month_key]
    expected = monthrange(year, month_num)[1]
    use = [r for r in rows if int(r["date"]) <= expected]
    prayers, iqamahs = [], []
    for row in sorted(use, key=lambda r: int(r["date"])):
        p, iq = convert_row(row, month_num)
        prayers.append(p)
        iqamahs.append(iq)
    if len(prayers) != expected:
        raise SystemExit(f"{month_key} {year}: got {len(prayers)}, expected {expected}")
    payload = {
        "month": MONTH_UP[month_key],
        "prayer_times": prayers,
        "iqamah_times": iqamahs,
        "jummah_iqamah": JUMMAH,
    }
    if year == 2026:
        path = OUT / f"{month_key}.json"
    else:
        d = OUT / str(year)
        d.mkdir(parents=True, exist_ok=True)
        path = d / f"{month_key}.json"
    path.write_text(json.dumps(payload, indent=2) + "\n")
    print(f"wrote {path.relative_to(ROOT)} days={len(prayers)}")
    return path


def main() -> None:
    data = json.loads(VISION.read_text())
    OUT.mkdir(parents=True, exist_ok=True)
    stale = OUT / "2028"
    if stale.exists():
        shutil.rmtree(stale)
        print("removed 2028/")
    for year in (2026, 2027):
        for key, rows in data["months"].items():
            write_month(year, key, rows)
    (OUT / "SOURCE.md").write_text(
        """# Shajalal Mosque (Crewe)

- **Registry slug:** `shajalal-mosque-crewe`
- **Official beginning-times sheet:** user-provided annual Crewe Shahjalal Masjid images (Electricity Street, CW2 7EW). No year printed on the sheet.
- **Filed as:** yearless **2026** (all 12 months) and **`2027/`** (all 12 months). Feb 29 on the sheet is omitted (neither year is a leap year).
- **DST note:** the printed sheet jumps on **26 Mar** / **29 Oct** (as on the page). Those civil DST dates match 2028, not 2026/2027 — times are stored as printed, not remapped.
- **Iqamah:** sheet has beginning columns only; iqamah currently = adhan pending Facebook jamat posts.
- **Jumu'ah:** not on the sheet; `12:45 / 13:30` from prior PrayersConnect mosque record khutba fields.
- **Facebook:** https://www.facebook.com/Crewe-Shajalal-Mosque-1616541218587558/
- Vision extract: `vision-2028-extract.json` (filename keeps extract provenance; calendar filed for 2026/2027)
"""
    )
    print("updated SOURCE.md")


if __name__ == "__main__":
    main()
