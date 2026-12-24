#!/usr/bin/env python3
"""Extract AFECC Ayr prayer times from AthanPlus monthly widgets (Athan.app)."""
from __future__ import annotations

import json
import re
import subprocess
from calendar import monthrange
from datetime import date
from pathlib import Path

MASJID_ID = "zKz3GZLO"
BASE_URL = (
    "https://timing.athanplus.com/masjid/widgets/monthly"
    f"?theme=1&masjid_id={MASJID_ID}&date={{year}}-{{month:02d}}-01"
)
OUT_DIR = Path("public/data/mosques/gb/ayr/afecc-ayr")
TITLE = "Al-Farooq Education and Community Centre (Ayr)"
UA = "Mozilla/5.0 (compatible; Sheffield-Masjids/1.0)"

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
MONTH_FILES = [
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


def fetch(url: str) -> str:
    result = subprocess.run(
        ["curl", "-fsSL", "-A", UA, url],
        check=True,
        capture_output=True,
        text=True,
    )
    return result.stdout


def normalize_time(value: str, prayer: str, *, sunset: str | None = None) -> str:
    value = value.strip()
    if not value:
        return ""
    if value.upper() == "SUNSET":
        return sunset or ""
    match = re.match(r"(\d{1,2}):(\d{2})\s*(AM|PM)?", value, re.I)
    if not match:
        return ""
    hour = int(match.group(1))
    minute = match.group(2)
    meridiem = (match.group(3) or "").upper()
    if meridiem:
        if meridiem == "PM" and hour != 12:
            hour += 12
        if meridiem == "AM" and hour == 12:
            hour = 0
    elif prayer == "dhuhr" and hour < 10:
        hour += 12
    elif prayer in {"asr", "maghrib", "isha"} and hour < 12:
        hour += 12
    elif prayer == "fajr" and hour == 12:
        hour = 0
    return f"{hour:02d}:{minute}"


def cell_texts(tr_html: str) -> list[str]:
    return [
        re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", c)).strip()
        for c in re.findall(r"<t[dh][^>]*>(.*?)</t[dh]>", tr_html, re.S | re.I)
    ]


def parse_prayer_rows(html: str) -> dict[int, dict]:
    rows: dict[int, dict] = {}
    for tr in re.finditer(r"<tr[^>]*>(.*?)</tr>", html, re.S | re.I):
        cells = cell_texts(tr.group(1))
        if len(cells) < 9 or not cells[0].isdigit():
            continue
        day = int(cells[0])
        rows[day] = {
            "fajr": normalize_time(cells[3], "fajr"),
            "shurooq": normalize_time(cells[4], "shurooq"),
            "dhuhr": normalize_time(cells[5], "dhuhr"),
            "asr": normalize_time(cells[6], "asr"),
            "maghrib": normalize_time(cells[7], "maghrib"),
            "isha": normalize_time(cells[8], "isha"),
            "weekday": cells[2].upper(),
        }
    return rows


def parse_iqamah_sparse(html: str) -> dict[int, dict]:
    idx = html.upper().find("IQAMAH")
    if idx < 0:
        return {}
    section = html[idx:]
    jumuah_break = re.search(r"JUMU", section, re.I)
    if jumuah_break:
        section = section[: jumuah_break.start()]
    rows: dict[int, dict] = {}
    for tr in re.finditer(r"<tr[^>]*>(.*?)</tr>", section, re.S | re.I):
        cells = cell_texts(tr.group(1))
        if len(cells) < 6:
            continue
        match = re.match(r"[A-Z]{3},\s*(\d{1,2})$", cells[0], re.I)
        if not match:
            continue
        day = int(match.group(1))
        rows[day] = {
            "fajr": cells[1],
            "dhuhr": cells[2],
            "asr": cells[3],
            "maghrib": cells[4],
            "isha": cells[5],
        }
    return rows


def expand_iqamah(days: list[int], sparse: dict[int, dict]) -> dict[int, dict]:
    if not sparse:
        return {}
    schedule_days = sorted(sparse)
    expanded: dict[int, dict] = {}
    cursor = 0
    for day in days:
        while cursor + 1 < len(schedule_days) and schedule_days[cursor + 1] <= day:
            cursor += 1
        if day < schedule_days[0]:
            continue
        expanded[day] = sparse[schedule_days[cursor]]
    return expanded


def parse_jummah(html: str) -> str:
    match = re.search(
        r'class="jumuah"[^>]*>\s*(\d{1,2}:\d{2}\s*(?:AM|PM)?)',
        html,
        re.I,
    )
    if match:
        return normalize_time(match.group(1), "dhuhr")
    match = re.search(r"JUMU['’]?AH[^\d]{0,40}(\d{1,2}:\d{2}\s*(?:AM|PM)?)", html, re.I)
    if match:
        return normalize_time(match.group(1), "dhuhr")
    return ""


def build_month(year: int, month: int) -> dict | None:
    html = fetch(BASE_URL.format(year=year, month=month))
    if TITLE not in html:
        print(f"  ! {year}-{month:02d}: unexpected title/body")
        return None
    prayer = parse_prayer_rows(html)
    if not prayer:
        print(f"  ! {year}-{month:02d}: no prayer rows")
        return None
    days_in_month = monthrange(year, month)[1]
    missing = [d for d in range(1, days_in_month + 1) if d not in prayer]
    if missing:
        print(f"  ! {year}-{month:02d}: missing prayer days {missing}")
        return None

    sparse = parse_iqamah_sparse(html)
    if not sparse:
        print(f"  ! {year}-{month:02d}: no iqamah rows")
        return None
    expanded = expand_iqamah(sorted(prayer), sparse)
    jummah = parse_jummah(html)
    if not jummah:
        friday = next(
            (d for d, row in prayer.items() if date(year, month, d).weekday() == 4),
            None,
        )
        if friday is not None and friday in expanded:
            jummah = normalize_time(expanded[friday]["dhuhr"], "dhuhr")
    if not jummah:
        raise SystemExit(f"missing jummah for {year}-{month:02d}")

    prayer_times = []
    iqamah_times = []
    for day in sorted(prayer):
        p = prayer[day]
        required = ("fajr", "shurooq", "dhuhr", "asr", "maghrib", "isha")
        if not all(p[k] for k in required):
            raise SystemExit(f"incomplete prayer row {year}-{month:02d}-{day}: {p}")
        dh = int(p["dhuhr"].split(":")[0])
        if not (10 <= dh <= 15):
            raise SystemExit(f"suspicious dhuhr {p['dhuhr']} on {year}-{month:02d}-{day}")
        if day not in expanded:
            raise SystemExit(f"missing expanded iqamah for {year}-{month:02d}-{day}")
        raw = expanded[day]
        iq = {
            "fajr": normalize_time(raw["fajr"], "fajr"),
            "dhuhr": normalize_time(raw["dhuhr"], "dhuhr"),
            "asr": normalize_time(raw["asr"], "asr"),
            "maghrib": normalize_time(raw["maghrib"], "maghrib", sunset=p["maghrib"]),
            "isha": normalize_time(raw["isha"], "isha"),
        }
        if not all(iq.values()):
            raise SystemExit(f"incomplete iqamah {year}-{month:02d}-{day}: {raw} -> {iq}")
        prayer_times.append(
            {
                "date": day,
                "fajr": p["fajr"],
                "shurooq": p["shurooq"],
                "dhuhr": p["dhuhr"],
                "asr": p["asr"],
                "maghrib": p["maghrib"],
                "isha": p["isha"],
            }
        )
        iqamah_times.append({"date_range": str(day), **iq})

    return {
        "month": MONTH_NAMES[month - 1],
        "prayer_times": prayer_times,
        "iqamah_times": iqamah_times,
        "jummah_iqamah": jummah,
    }


def write_month(year: int, month: int, payload: dict) -> Path:
    if year == 2026:
        path = OUT_DIR / f"{MONTH_FILES[month - 1]}.json"
    else:
        path = OUT_DIR / str(year) / f"{MONTH_FILES[month - 1]}.json"
        path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(payload, indent=2) + "\n")
    return path


def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    written: list[str] = []
    for year, months in ((2026, range(1, 13)), (2027, range(1, 13))):
        for month in months:
            print(f"fetch {year}-{month:02d}")
            try:
                payload = build_month(year, month)
            except subprocess.CalledProcessError as exc:
                print(f"  ! fetch failed: {exc}")
                continue
            if not payload:
                continue
            path = write_month(year, month, payload)
            written.append(
                f"{path} days={len(payload['prayer_times'])} "
                f"jummah={payload['jummah_iqamah']}"
            )
            if year == 2026 and month == 12:
                d24 = next(x for x in payload["prayer_times"] if x["date"] == 24)
                i24 = next(x for x in payload["iqamah_times"] if x["date_range"] == "24")
                assert d24["fajr"] == "06:47", d24
                assert d24["dhuhr"] == "12:23", d24
                assert d24["asr"] == "13:40", d24
                assert d24["maghrib"] == "15:55", d24
                assert d24["isha"] == "17:47", d24
                assert i24["fajr"] == "07:07", i24
                assert i24["maghrib"] == "15:55", i24
                assert payload["jummah_iqamah"] == "13:00", payload["jummah_iqamah"]
                print("  verified Dec 24 vs Ayr live board / AthanPlus")
    print("wrote:")
    for line in written:
        print(" ", line)


if __name__ == "__main__":
    main()
