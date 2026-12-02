#!/usr/bin/env python3
"""Full-year Madina Masjid Sheffield resync from official Mawaqit page.

Rewrites adhan (calendar) + iqamah (iqamaCalendar) + jummah for every month
file present under madina-masjid-sheffield. No astronomical calculation.
"""
from __future__ import annotations

import json
import re
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DIR = ROOT / "public/data/mosques/gb/sheffield/madina-masjid-sheffield"
URL = "https://mawaqit.net/en/madina-masjid-sheffield-sheffield-s8-0zu-united-kingdom"
UA = {"User-Agent": "sheffield-masjids/1.0"}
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


def fetch_html() -> str:
    return (
        urllib.request.urlopen(urllib.request.Request(URL, headers=UA), timeout=45)
        .read()
        .decode("utf-8", "replace")
    )


def extract_array(html: str, marker: str):
    i = html.find(marker)
    if i < 0:
        raise RuntimeError(f"missing {marker}")
    i = i + len(marker)
    while i < len(html) and html[i].isspace():
        i += 1
    if html[i] != "[":
        raise RuntimeError(f"expected array after {marker}")
    depth = 0
    for j in range(i, len(html)):
        if html[j] == "[":
            depth += 1
        elif html[j] == "]":
            depth -= 1
            if depth == 0:
                return json.loads(html[i : j + 1])
    raise RuntimeError(f"unclosed array after {marker}")


def resolve_iqamah(adhan: str, token: str) -> str:
    token = token.strip()
    if token.startswith("+"):
        h, m = map(int, adhan.split(":"))
        total = h * 60 + m + int(token[1:])
        return f"{total // 60:02d}:{total % 60:02d}"
    if re.fullmatch(r"\d{1,2}:\d{2}", token):
        hh, mm = token.split(":")
        return f"{int(hh):02d}:{mm}"
    raise RuntimeError(f"unsupported iqamah token {token!r}")


def month_payload(calendar_month: dict, iqama_month: dict, jumua: str, label: str) -> dict:
    days = sorted(int(k) for k in calendar_month.keys())
    prayer_times = []
    iqamah_times = []
    for day in days:
        adhan = calendar_month[str(day)]
        iq_raw = iqama_month[str(day)]
        if len(adhan) < 6 or len(iq_raw) < 5:
            raise RuntimeError(f"{label} day {day} incomplete: {adhan=} {iq_raw=}")
        fajr, shurooq, dhuhr, asr, maghrib, isha = adhan[:6]
        prayer_times.append(
            {
                "date": day,
                "fajr": fajr,
                "shurooq": shurooq,
                "dhuhr": dhuhr,
                "asr": asr,
                "maghrib": maghrib,
                "isha": isha,
            }
        )
        iqamah_times.append(
            {
                "date_range": str(day),
                "fajr": resolve_iqamah(fajr, iq_raw[0]),
                "dhuhr": resolve_iqamah(dhuhr, iq_raw[1]),
                "asr": resolve_iqamah(asr, iq_raw[2]),
                "maghrib": resolve_iqamah(maghrib, iq_raw[3]),
                "isha": resolve_iqamah(isha, iq_raw[4]),
            }
        )
    return {
        "month": label,
        "prayer_times": prayer_times,
        "iqamah_times": iqamah_times,
        "jummah_iqamah": jumua,
    }


def count_diffs(old: dict, new: dict) -> list[str]:
    changes: list[str] = []
    if old.get("jummah_iqamah") != new.get("jummah_iqamah"):
        changes.append(
            f"jummah {old.get('jummah_iqamah')} -> {new.get('jummah_iqamah')}"
        )

    def index_prayer(month: dict) -> dict[int, dict]:
        return {p["date"]: p for p in month.get("prayer_times") or []}

    def iq_for(month: dict, day: int) -> dict | None:
        for row in month.get("iqamah_times") or []:
            dr = str(row.get("date_range", ""))
            if "-" in dr:
                a, b = map(int, dr.split("-", 1))
                if a <= day <= b:
                    return row
            elif dr == str(day):
                return row
        return None

    old_p = index_prayer(old)
    new_p = index_prayer(new)
    for day in sorted(set(old_p) | set(new_p)):
        a, b = old_p.get(day), new_p.get(day)
        if a is None or b is None:
            changes.append(f"day {day}: prayer row add/remove")
            continue
        for field in ("fajr", "shurooq", "dhuhr", "asr", "maghrib", "isha"):
            if a.get(field) != b.get(field):
                changes.append(f"day {day} adhan.{field} {a.get(field)} -> {b.get(field)}")
        oi, ni = iq_for(old, day), iq_for(new, day)
        if oi is None or ni is None:
            changes.append(f"day {day}: iqamah row add/remove")
            continue
        for field in ("fajr", "dhuhr", "asr", "maghrib", "isha"):
            if oi.get(field) != ni.get(field):
                changes.append(
                    f"day {day} iqamah.{field} {oi.get(field)} -> {ni.get(field)}"
                )
    return changes


def main() -> None:
    html = fetch_html()
    calendar = extract_array(html, '"calendar":')
    iqama = extract_array(html, '"iqamaCalendar":')
    m = re.search(r'"jumua"\s*:\s*"([^"]*)"', html)
    if not m:
        raise RuntimeError("jumua missing")
    jumua = m.group(1)
    assert len(calendar) == 12 and len(iqama) == 12
    print(f"Mawaqit jumua={jumua}")

    total = 0
    for idx, fname in enumerate(MONTH_FILES):
        path = DIR / f"{fname}.json"
        if not path.exists():
            print(f"skip missing {fname}")
            continue
        old = json.loads(path.read_text())
        new = month_payload(
            calendar[idx], iqama[idx], jumua, fname.upper()
        )
        changes = count_diffs(old, new)
        path.write_text(json.dumps(new, indent=2) + "\n")
        print(f"{fname}: {len(changes)} field changes")
        for c in changes[:12]:
            print(f"  {c}")
        if len(changes) > 12:
            print(f"  ... +{len(changes) - 12} more")
        total += len(changes)
    print(f"\n{total} total field changes across months")


if __name__ == "__main__":
    main()
