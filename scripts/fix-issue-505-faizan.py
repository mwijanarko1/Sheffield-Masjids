#!/usr/bin/env python3
"""Apply remaining #505 Faizan Aylesbury cells from AirMyPrayer id=5.

AirMyPrayer /ayl-5 is the registry website for this mosque and the named
publisher already used for its December corrections. The API publishes only
today + tomorrow, so only those dated rows are updated. No extrapolation.
"""

from __future__ import annotations

import json
import re
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
PATH = ROOT / "public/data/mosques/gb/aylesbury/faizan-e-siddeeq-e-akbar/january.json"
API = "https://www.airmyprayer.co.uk/api/prayertimes?id=5"
TIME_RE = re.compile(r"^\d{2}:\d{2}$")
UA = "Mozilla/5.0 (compatible; MasjidlyDataBot/1.0; +https://masjidly.com)"


def hhmm(value: str | None) -> str:
    if not value:
        return ""
    m = re.match(r"(\d{1,2})[:.](\d{2})", str(value).strip())
    if not m:
        return ""
    return f"{int(m.group(1)):02d}:{m.group(2)}"


def fetch(url: str) -> dict:
    req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept": "application/json"})
    with urllib.request.urlopen(req, timeout=30) as resp:
        return json.loads(resp.read().decode())


def ensure_daily_iqamah(month: dict, day: int) -> dict:
    key = str(day)
    for row in month["iqamah_times"]:
        if row.get("date_range") == key:
            return row
    row = {
        "date_range": key,
        "fajr": "",
        "dhuhr": "",
        "asr": "",
        "maghrib": "",
        "isha": "",
    }
    month["iqamah_times"].append(row)
    month["iqamah_times"].sort(key=lambda r: int(str(r["date_range"]).split("-")[0]))
    return row


def set_field(row: dict, field: str, want: str, label: str, changes: list[str]) -> None:
    if not want:
        return
    assert TIME_RE.match(want), f"{label}: bad {field}={want!r}"
    old = row.get(field)
    if old == want:
        return
    row[field] = want
    changes.append(f"{label}: {field} {old} -> {want}")


def apply_day(month: dict, iso: str, block: dict, changes: list[str]) -> None:
    y, mo, d = map(int, iso.split("-"))
    assert y == 2027 and mo == 1, iso
    jamaat = block["jamaat"]
    begins = block["begins"]
    prayer = next(row for row in month["prayer_times"] if row["date"] == d)
    iq = ensure_daily_iqamah(month, d)
    adhan_label = f"faizan-e-siddeeq-e-akbar 2027-01-{d:02d} adhan (AirMyPrayer)"
    iqamah_label = f"faizan-e-siddeeq-e-akbar 2027-01-{d:02d} iqamah (AirMyPrayer)"
    mapping = {
        "fajr": "fajr",
        "sunrise": "shurooq",
        "dhuhr": "dhuhr",
        "asr": "asr",
        "maghrib": "maghrib",
        "isha": "isha",
    }
    for src, dest in mapping.items():
        set_field(prayer, dest, hhmm(begins.get(src)), adhan_label, changes)
    for field in ("fajr", "dhuhr", "asr", "maghrib", "isha"):
        set_field(iq, field, hhmm(jamaat.get(field)), iqamah_label, changes)


def main() -> None:
    data = fetch(API)
    assert data.get("ok") is True, data
    month = json.loads(PATH.read_text())
    changes: list[str] = []

    for key in ("today", "tomorrow"):
        block = data[key]
        apply_day(month, block["date"], block, changes)

    jummah = " / ".join(
        hhmm(data["today"]["jamaat"].get(k))
        for k in ("jummah1", "jummah2")
        if data["today"]["jamaat"].get(k)
    )
    if jummah and month.get("jummah_iqamah") != jummah:
        changes.append(f"faizan-e-siddeeq-e-akbar jummah {month.get('jummah_iqamah')} -> {jummah}")
        month["jummah_iqamah"] = jummah

    if not changes:
        print("No changes.")
        return

    PATH.write_text(json.dumps(month, indent=2) + "\n")
    print(f"Wrote {PATH.relative_to(ROOT)} ({len(changes)} changes)")
    for line in changes:
        print(f"  {line}")


if __name__ == "__main__":
    main()
