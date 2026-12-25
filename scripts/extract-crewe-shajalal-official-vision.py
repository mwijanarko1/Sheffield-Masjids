#!/usr/bin/env python3
"""Write Crewe Shahjalal official annual timetable from vision JSON (#420 follow-up).

Input: /tmp/crewe-vision-extract.json (12h printed times from mosque sheet images).
Year inferred as 2028 (leap + UK DST on Mar 26 / Oct 29).

Also refreshes yearless december.json (2026 coverage) from the same December
rows — December is GMT on both calendars; PrayersConnect Dec disagreed with
the mosque sheet.
"""
from __future__ import annotations

import json
from calendar import monthrange
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "public" / "data" / "mosques" / "gb" / "crewe" / "shajalal-mosque-crewe"
VISION = (
    ROOT
    / "public"
    / "data"
    / "mosques"
    / "gb"
    / "crewe"
    / "shajalal-mosque-crewe"
    / "vision-2028-extract.json"
)
TIME_RE_OK = True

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

# Dual Jumu'ah khutba from prior PrayersConnect mosque `record` fields (not on this sheet).
JUMMAH = "12:45 / 13:30"


def to_24h(token: str, *, afternoon: bool) -> str:
    token = token.strip().lower().replace(".", ":")
    if token.startswith("0") and len(token) >= 4 and token[1].isdigit():
        # printed 09:59 style
        pass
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
    """Map printed 12h cells to 24h prayer + iqamah (iqamah = beginning; no jamat cols)."""
    day = int(row["date"])
    fajr = to_24h(row["fajr"], afternoon=False)
    sunrise = to_24h(row["sunrise"], afternoon=False)
    # Zuhr: winter months often 12:xx; summer 1:xx PM
    zuhr_raw = row["zuhr"]
    zh = int(zuhr_raw.split(":")[0])
    # 12:xx is noon (keep 12); 1:xx–6:xx afternoon → +12; never 00 for zuhr
    if zh == 12:
        dhuhr = f"12:{int(zuhr_raw.split(':')[1]):02d}"
    else:
        dhuhr = to_24h(zuhr_raw, afternoon=True)
    asr = to_24h(row["asr"], afternoon=True)
    maghrib = to_24h(row["magrib"], afternoon=True)
    isha = to_24h(row["isha"], afternoon=True)

    # Sanity: order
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


def write_month(year: int | None, month_key: str, rows: list[dict]) -> Path:
    month_num = MONTH_NUM[month_key]
    expected = monthrange(year or 2028, month_num)[1]
    # For yearless 2026 february, skip day 29 if present
    if year == 2026 and month_num == 2:
        rows = [r for r in rows if int(r["date"]) <= 28]
        expected = 28
    if year == 2028 and month_num == 2:
        expected = 29

    prayers, iqamahs = [], []
    for row in sorted(rows, key=lambda r: int(r["date"])):
        if int(row["date"]) > expected:
            continue
        p, iq = convert_row(row, month_num)
        prayers.append(p)
        iqamahs.append(iq)

    if len(prayers) != expected:
        raise SystemExit(
            f"{month_key} year={year}: got {len(prayers)} days, expected {expected}"
        )

    payload = {
        "month": MONTH_UP[month_key],
        "prayer_times": prayers,
        "iqamah_times": iqamahs,
        "jummah_iqamah": JUMMAH,
    }
    if year is None or year == 2026:
        path = OUT / f"{month_key}.json"
    else:
        d = OUT / str(year)
        d.mkdir(parents=True, exist_ok=True)
        path = d / f"{month_key}.json"
    path.write_text(json.dumps(payload, indent=2) + "\n")
    print(
        f"wrote {path.relative_to(ROOT)} days={len(prayers)} "
        f"d1={prayers[0]['fajr']}/{prayers[0]['dhuhr']} "
        f"dN={prayers[-1]['fajr']}/{prayers[-1]['dhuhr']}"
    )
    return path


def main() -> None:
    data = json.loads(VISION.read_text())
    assert data["year_guess"]["inferred_year"] == 2028
    OUT.mkdir(parents=True, exist_ok=True)

    # Full official year
    for key, rows in data["months"].items():
        write_month(2028, key, rows)

    # Current timetable year (2026): December only from this sheet (GMT month).
    # Do not copy Mar–Oct into yearless 2026 — DST transition days differ (2026 ≠ 2028).
    write_month(2026, "december", data["months"]["december"])

    source = f"""# Shajalal Mosque (Crewe)

- **Registry slug:** `shajalal-mosque-crewe`
- **Official timetable:** user-provided annual sheet images (Crewe Shahjalal Masjid, Electricity Street, CW2 7EW)
- **Inferred year on sheet:** **2028** (Feb `*29` leap day; UK clocks +1h on **26 Mar**; −1h on **29 Oct**)
- **Written:**
  - `2028/january.json` … `2028/december.json` (full year from sheet)
  - yearless `december.json` for **2026** (GMT December; replaces prior PrayersConnect extract which disagreed, e.g. Dec 1 Fajr sheet `06:21` vs PC `05:54`)
- **Iqamah:** sheet has beginning times only → iqamah = adhan for each prayer
- **Jumu'ah:** not printed on the sheet; kept `12:45 / 13:30` from prior PrayersConnect mosque `record` khutba fields
- **Do not** use this sheet’s Mar/Oct transition days for 2026/2027 yearless months (DST dates differ)
- Vision extract: `/tmp/crewe-vision-extract.json` via `scripts/extract-crewe-shajalal-official-vision.py`
"""
    (OUT / "SOURCE.md").write_text(source)
    print("updated SOURCE.md")


if __name__ == "__main__":
    main()
